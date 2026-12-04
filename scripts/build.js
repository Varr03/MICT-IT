// Copies the static app into dist/.
import { cpSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
cpSync('src', 'dist', { recursive: true });
cpSync('data', 'dist/data', { recursive: true });
console.log('Built to dist/');
