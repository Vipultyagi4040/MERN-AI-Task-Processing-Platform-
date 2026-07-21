import { spawn } from 'child_process';

process.env.NODE_ENV = 'test';

const child = spawn(process.execPath, ['--test'], { stdio: 'inherit' });

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
