import { spawnSync } from 'node:child_process';
import '../src/load-env.ts';

const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('Usage: tsx scripts/with-env.ts <command> [...args]');
  process.exit(1);
}

const result = spawnSync(args[0], args.slice(1), {
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
