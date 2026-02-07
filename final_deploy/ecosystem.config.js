module.exports = {
    apps: [{
        name: "universal-backend",
        script: "./server.js",
        env_production: {
            NODE_ENV: "production",
            PORT: 5004
            // Add other environment variables here or use .env file
        },
        env_development: {
            NODE_ENV: "development",
            PORT: 5004
        }
    }]
};
