const { spawn } = require('child_process');

async function wait(ms){return new Promise(r=>setTimeout(r,ms));}

async function run() {
  const server = spawn('node', ['server.js'], { cwd: __dirname, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => process.stdout.write(`[server] ${d}`));
  server.stderr.on('data', (d) => process.stderr.write(`[server-err] ${d}`));

  // wait for server ready text or short timeout
  let ready = false;
  server.stdout.on('data', (d) => {
    if (d.toString().toLowerCase().includes('server running')) ready = true;
  });

  for (let i=0;i<30;i++){
    if (ready) break;
    await wait(500);
  }

  if (!ready) {
    console.error('Server did not start in time, aborting');
    server.kill();
    process.exit(1);
  }

  const base = 'http://localhost:' + (process.env.PORT || 5000) + '/api/auth';
  const rand = Date.now();
  const email = `testuser+${rand}@example.com`;
  const password = 'Password123!';

  try {
    console.log('Registering user', email);
    let res = await fetch(base + '/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Test', lastName: 'User', email, password })
    });
    const j1 = await res.json();
    console.log('Register response', res.status, j1);

    const code = j1.verificationCode;
    if (!code) {
      console.log('No verificationCode in response (email likely sent). Attempting to fetch code from DB not supported here.');
    } else {
      console.log('Using code', code, 'to verify');
      res = await fetch(base + '/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const j2 = await res.json();
      console.log('Verify response', res.status, j2);
    }

    console.log('Logging in');
    res = await fetch(base + '/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const j3 = await res.json();
    console.log('Login response', res.status, j3);

    if (res.status === 200 && j3.token) console.log('Auth flow succeeded');
    else console.error('Auth flow failed');
  } catch (err) {
    console.error('Test error', err);
  } finally {
    server.kill();
  }
}

run();
