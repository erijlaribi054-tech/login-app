import { spawn } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const backendCwd = path.join(root, 'back hounaida');

const children = [];
let shuttingDown = false;

function startProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
  });

  children.push(child);

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${name}] stopped with code ${code ?? 'unknown'}`);
      shutdown(code ?? 1);
    }
  });
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }

  setTimeout(() => process.exit(exitCode), 300);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

console.log('Starting backend (Spring Boot) and frontend (Vite)...');
startProcess('backend', 'mvnw.cmd', ['spring-boot:run'], backendCwd);
startProcess('frontend', 'npm', ['run', 'dev:front'], root);
