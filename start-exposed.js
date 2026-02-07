const { spawn, exec } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Try to load express from backend
let express;
const request = require('http').request;

try {
    express = require('./backend/node_modules/express');
} catch (e) {
    console.error('Could not find express in backend/node_modules. Please run "npm install" in backend directory.');
    process.exit(1);
}

// Configuration
const PORTS = {
    BACKEND: 5001,
    FRONTEND: 3000,
    PROXY: 8080
};
const FRONTEND_ENV_PATH = path.join(__dirname, 'frontend', '.env');
const NGROK_API = 'http://127.0.0.1:4040/api/tunnels';
const NGROK_CONFIG_PATH = path.join(__dirname, 'ngrok-universal.yml');

// Colors for console output
const COLORS = {
    RESET: '\x1b[0m',
    GREEN: '\x1b[32m',
    YELLOW: '\x1b[33m',
    CYAN: '\x1b[36m',
    RED: '\x1b[31m',
    BOLD: '\x1b[1m'
};

const log = (msg, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    let color = COLORS.RESET;
    if (type === 'success') color = COLORS.GREEN;
    if (type === 'warn') color = COLORS.YELLOW;
    if (type === 'error') color = COLORS.RED;
    if (type === 'info') color = COLORS.CYAN;
    console.log(`${COLORS.BOLD}[${timestamp}]${COLORS.RESET} ${color}${msg}${COLORS.RESET}`);
};

// Helper to spawn processes
const startProcess = (command, args, cwd, env = {}, name, useShell = true) => {
    const proc = spawn(command, args, {
        cwd,
        env: { ...process.env, ...env },
        shell: useShell
    });

    proc.stdout.on('data', (data) => {
        const str = data.toString().trim();
        // Always show backend logs for debugging
        if (name === 'backend') {
            console.log(`[${name}] ${str}`);
        } else if (str && (str.toLowerCase().includes('error') || str.toLowerCase().includes('running'))) {
            console.log(`[${name}] ${str}`);
        }
    });

    proc.stderr.on('data', (data) => {
        const str = data.toString().trim();
        if (str && (str.toLowerCase().includes('error') || str.toLowerCase().includes('fail'))) {
            console.error(`[${name}] ${str}`);
        }
    });

    proc.on('close', (code) => {
        if (code !== 0 && code !== null) {
            log(`${name} exited with code ${code}`, 'error');
        }
    });

    return proc;
};

// Helper to fetch ngrok tunnels
const getTunnels = () => {
    return new Promise((resolve) => {
        const req = http.get(NGROK_API, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve(parsed.tunnels || []);
                } catch (e) {
                    resolve([]);
                }
            });
        });
        req.on('error', () => resolve([]));
    });
};

const waitForTunnel = async () => {
    log('Waiting for ngrok tunnel to initialize...', 'info');
    let attempts = 0;
    while (attempts < 20) {
        const tunnels = await getTunnels();
        // Look for the tunnel forwarding our PROXY port
        const tunnel = tunnels.find(t => t.config.addr.endsWith(PORTS.PROXY.toString()) || t.config.addr.includes(PORTS.PROXY.toString()));

        if (tunnel) {
            return tunnel.public_url;
        }
        await new Promise(r => setTimeout(r, 1000));
        attempts++;
        process.stdout.write('.');
    }
    throw new Error('Timeout waiting for ngrok tunnel');
};

const updateFrontendEnv = (backendUrl) => {
    log(`Updating frontend .env with API URL: ${backendUrl}`, 'info');
    let content = '';

    if (fs.existsSync(FRONTEND_ENV_PATH)) {
        content = fs.readFileSync(FRONTEND_ENV_PATH, 'utf8');
    }

    const lines = content.split('\n');
    let found = false;
    const newLines = lines.map(line => {
        if (line.trim().startsWith('REACT_APP_API_URL=')) {
            found = true;
            return `REACT_APP_API_URL=${backendUrl}/api`;
        }
        return line;
    });

    if (!found) {
        newLines.push(`REACT_APP_API_URL=${backendUrl}/api`);
    }

    fs.writeFileSync(FRONTEND_ENV_PATH, newLines.join('\n'));
    log('Frontend configuration updated successfully', 'success');
};


const getDefaultConfigPath = () => {
    return new Promise((resolve) => {
        exec('ngrok config check', (err, stdout) => {
            if (stdout && stdout.includes('at ')) {
                const configPath = stdout.split('at ')[1].trim();
                resolve(configPath);
                return;
            }

            const home = process.env.HOME || process.env.USERPROFILE;
            const standardPaths = [
                path.join(home, 'Library/Application Support/ngrok/ngrok.yml'),
                path.join(home, '.ngrok2/ngrok.yml'),
                path.join(home, '.ngrok2/ngrok.yaml'),
                path.join(home, '.config/ngrok/ngrok.yml')
            ];

            for (const p of standardPaths) {
                if (fs.existsSync(p)) {
                    resolve(p);
                    return;
                }
            }
            resolve(null);
        });
    });
};

const createNgrokConfig = () => {
    // Only one tunnel for PROXY
    const config = `version: "2"
tunnels:
  proxy:
    proto: http
    addr: ${PORTS.PROXY}
`;
    fs.writeFileSync(NGROK_CONFIG_PATH, config);
};


// --- PROXY SERVER LOGIC ---
const startProxyServer = () => {
    const app = express();

    // Simple streaming proxy function
    const proxyRequest = (targetPort, req, res) => {
        const options = {
            hostname: 'localhost',
            port: targetPort,
            path: req.url,
            method: req.method,
            headers: req.headers
        };

        const proxyReq = request(options, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
        });

        proxyReq.on('error', (e) => {
            // Suppress errors during startup/shutdown
            if (!res.headersSent) res.sendStatus(502);
        });

        req.pipe(proxyReq, { end: true });
    };

    app.use((req, res) => {
        if (req.url.startsWith('/api')) {
            // Forward to Backend
            proxyRequest(PORTS.BACKEND, req, res);
        } else {
            // Forward to Frontend
            proxyRequest(PORTS.FRONTEND, req, res);
        }
    });

    app.listen(PORTS.PROXY, () => {
        log(`Proxy server running on port ${PORTS.PROXY}`, 'success');
    });
};

const main = async () => {
    log('Starting Universal Cables Exposure Script (Proxy Mode)', 'info');

    // 0. Cleanup
    try { exec('pkill ngrok'); } catch (e) { }

    // 1. Start Proxy Server
    startProxyServer();

    // 2. Setup Ngrok
    log('Preparing ngrok configuration...', 'info');
    createNgrokConfig();
    const defaultConfig = await getDefaultConfigPath();

    let ngrokArgs = ['start', 'proxy']; // Start only the proxy tunnel
    if (defaultConfig) {
        log(`Loaded user ngrok config from: ${defaultConfig}`, 'info');
        ngrokArgs.push(`--config=${defaultConfig}`);
    } else {
        log('Warning: No default ngrok config found.', 'warn');
    }
    ngrokArgs.push(`--config=${NGROK_CONFIG_PATH}`);

    log(`Starting ngrok tunnel for proxy (Port ${PORTS.PROXY})...`, 'info');
    const ngrok = startProcess(`ngrok`, ngrokArgs, process.cwd(), {}, 'ngrok', false);

    try {
        const publicUrl = await waitForTunnel();
        log('\nTunnel URL acquired:', 'success');
        log(`Public Access URL: ${publicUrl}`, 'success');

        // 3. Configure Frontend (Point it to the PUBLIC URL/api)
        // Requests go Public -> Proxy -> Backend
        updateFrontendEnv(publicUrl);

        // 4. Start Backend
        // Backend needs to allow CORS from the public URL (which is also the origin)
        const corsOrigins = `http://localhost:3000,${publicUrl}`;
        log(`Starting Backend Server (Port ${PORTS.BACKEND})...`, 'info');
        const backendEnv = {
            PORT: PORTS.BACKEND,
            CORS_ORIGIN: corsOrigins,
            DB_CONNECT_TIMEOUT: 10000
        };
        const backend = startProcess('npm', ['start'], path.join(__dirname, 'backend'), backendEnv, 'backend');

        // 5. Start Frontend
        log(`Starting Frontend Server (Port ${PORTS.FRONTEND})...`, 'info');
        // Fix "Invalid Host header" error by disabling host check
        const frontendEnv = { DANGEROUSLY_DISABLE_HOST_CHECK: 'true' };
        const frontend = startProcess('npm', ['start'], path.join(__dirname, 'frontend'), frontendEnv, 'frontend');

        log('\n===================================================', 'warn');
        log('SYSTEM IS RUNNING AND EXPOSED!', 'success');
        log(`SHARE THIS LINK: ${COLORS.BOLD}${publicUrl}${COLORS.RESET}`, 'success');
        log('Press Ctrl+C to stop all services.', 'warn');
        log('===================================================\n', 'warn');

        const exitHandler = () => {
            log('\nShutting down...', 'warn');
            ngrok.kill();
            backend.kill();
            frontend.kill();
            process.exit();
        };

        process.on('SIGINT', exitHandler);
        process.on('SIGTERM', exitHandler);

        await new Promise(() => { });

    } catch (err) {
        log(`Error: ${err.message}`, 'error');
        if (ngrok) ngrok.kill();
        process.exit(1);
    }
};

main();
