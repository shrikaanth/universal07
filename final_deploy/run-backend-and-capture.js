const { spawn } = require('child_process');
const fs = require('fs');

const logStream = fs.createWriteStream('server.log', { flags: 'a' });

const server = spawn('node', ['server.js']);

server.stdout.pipe(logStream);
server.stderr.pipe(logStream);

server.on('close', (code) => {
    console.log(`Server exited with code ${code}`);
});

console.log('Server started, piping to server.log');
// Keep this process alive
setInterval(() => { }, 1000);
