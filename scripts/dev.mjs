import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const backendCwd = path.join(root, 'back hounaida');
const backendHealthUrl = process.env.BACKEND_HEALTH_URL || 'http://localhost:8080/api/auth/test';
const backendStartTimeoutMs = Number(process.env.BACKEND_START_TIMEOUT_MS || 120000);
const backendPollIntervalMs = Number(process.env.BACKEND_POLL_INTERVAL_MS || 1000);
const isWindows = process.platform === 'win32';
const npmCommand = 'npm';
const mvnwCommand = isWindows ? 'mvnw.cmd' : './mvnw';

const children = [];
let shuttingDown = false;

function startProcess(name, command, args, cwd) {
  const spawnCommand = isWindows ? 'cmd.exe' : command;
  const spawnArgs = isWindows
    ? ['/d', '/s', '/c', toWindowsCommand(command, args)]
    : args;
  const child = spawn(spawnCommand, spawnArgs, {
    cwd,
    stdio: 'inherit',
  });

  children.push(child);

  child.on('error', (error) => {
    if (!shuttingDown) {
      console.error(`[${name}] failed to start: ${error.message}`);
      shutdown(1);
    }
  });

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${name}] stopped with code ${code ?? 'unknown'}`);
      shutdown(code ?? 1);
    }
  });

  return child;
}

function toWindowsCommand(command, args) {
  return [command, ...args].map(quoteWindowsArg).join(' ');
}

function quoteWindowsArg(value) {
  if (!/[\s"]/u.test(value)) return value;
  return `"${value.replace(/"/g, '\\"')}"`;
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (child.exitCode === null && child.pid) {
      if (isWindows) {
        spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        child.kill('SIGTERM');
      }
    }
  }

  setTimeout(() => process.exit(exitCode), 300);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function probeHealth(urlString) {
  return new Promise((resolve) => {
    try {
      const target = new URL(urlString);
      const client = target.protocol === 'https:' ? https : http;
      const request = client.request(
        {
          method: 'GET',
          hostname: target.hostname,
          port: target.port || (target.protocol === 'https:' ? 443 : 80),
          path: `${target.pathname}${target.search}`,
          timeout: 2000,
        },
        (response) => {
          const healthy = response.statusCode >= 200 && response.statusCode < 300;
          response.resume();
          resolve(healthy);
        }
      );

      request.on('error', () => resolve(false));
      request.on('timeout', () => {
        request.destroy();
        resolve(false);
      });

      request.end();
    } catch {
      resolve(false);
    }
  });
}

async function waitForBackendReady() {
  const maxAttempts = Math.max(1, Math.ceil(backendStartTimeoutMs / backendPollIntervalMs));
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (await probeHealth(backendHealthUrl)) {
      return true;
    }

    if (attempt % 5 === 0) {
      console.log(`Waiting for backend... (${attempt}/${maxAttempts})`);
    }

    await sleep(backendPollIntervalMs);
  }

  return false;
}

async function main() {
  console.log('Starting frontend (Vite)...');

  const backendAlreadyRunning = await probeHealth(backendHealthUrl);
  if (backendAlreadyRunning) {
    console.log(`Backend already running on ${backendHealthUrl}, skipping Spring Boot startup.`);
  } else {
    console.log('Starting backend (Spring Boot)...');
    startProcess('backend', mvnwCommand, ['spring-boot:run'], backendCwd);

    const ready = await waitForBackendReady();
    if (!ready) {
      console.error(`Backend did not become healthy within ${backendStartTimeoutMs / 1000}s.`);
      shutdown(1);
      return;
    }

    console.log('Backend is ready.');
  }

  startProcess('frontend', npmCommand, ['run', 'dev:front'], root);
}

main().catch((error) => {
  console.error('Failed to start development environment:', error);
  shutdown(1);
});
