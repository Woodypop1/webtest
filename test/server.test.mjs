import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, describe, it } from 'node:test';

const port = '4287';
let serverProcess;

async function waitForServer(url) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < 5000) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  throw new Error(`Timed out waiting for ${url}`);
}

describe('Node static server', () => {
  before(async () => {
    serverProcess = spawn(process.execPath, ['server.mjs'], {
      env: { ...process.env, HOST: '127.0.0.1', PORT: port },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await waitForServer(`http://127.0.0.1:${port}/`);
  });

  after(() => {
    serverProcess?.kill();
  });

  it('serves the homepage', async () => {
    const response = await fetch(`http://127.0.0.1:${port}/`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(html, /Neon Quest Arcade/);
  });

  it('serves JavaScript assets', async () => {
    const response = await fetch(`http://127.0.0.1:${port}/src/main.js`);
    const script = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/javascript/);
    assert.match(script, /playButton\.addEventListener/);
  });
});
