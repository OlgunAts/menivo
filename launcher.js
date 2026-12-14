const { spawn } = require('node:child_process');
let url = 'http://127.0.0.1:3741';
async function online() {
  try {
    const a = await (await fetch(url + '/api/me', { signal: AbortSignal.timeout(1500) })).json();
    return a.local && a.app === 'menivo';
  } catch {
    return false;
  }
}
(async () => {
  if (require('node:fs').existsSync('.env')) process.loadEnvFile('.env');
  if (process.env.BASE_URL) {
    require('./server');
    return;
  }
  if (process.env.PORT) url = 'http://127.0.0.1:' + Number(process.env.PORT);
  if (!(await online())) require('./server');
  if (await online()) spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true });
})();
