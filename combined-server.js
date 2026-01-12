const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = 8080;

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'frontend', 'build')));

// Proxy API requests to backend
app.use('/api', createProxyMiddleware({
    target: 'http://localhost:5004',
    changeOrigin: true,
}));

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'build', 'index.html'));
});

app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🌐 Universal Cables - Combined Server');
    console.log('='.repeat(60));
    console.log(`✅ Server running on: http://localhost:${PORT}`);
    console.log(`📡 Backend proxied from: http://localhost:5004`);
    console.log('='.repeat(60));
    console.log('');
    console.log('Now run: ngrok http 8080');
    console.log('');
});
