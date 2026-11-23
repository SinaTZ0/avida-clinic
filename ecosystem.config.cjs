module.exports = {
  apps: [
    {
      name: 'avida-clinic',
      script: './apps/api/src/index.mjs',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 8080,
      },
    },
  ],
};
