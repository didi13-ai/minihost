// ============================================================
// PM2 Ecosystem — Configuration de l'application CloudHost
// Usage : pm2 start ecosystem.config.js
// ============================================================

module.exports = {
  apps: [
    {
      name: "cloudhost-api",
      script: "./src/index.js",
      cwd: "/var/www/cloudhost/backend",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "256M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        JWT_SECRET: "cloudhost_super_secret_jwt_key_2024",
      },
      log_file: "/var/log/pm2-cloudhost.log",
      out_file: "/var/log/pm2-cloudhost-out.log",
      error_file: "/var/log/pm2-cloudhost-err.log",
      merge_logs: true,
      time: true,
    },
  ],
};
