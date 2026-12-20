import { copyFileSync } from 'node:fs';

copyFileSync('db.json', 'db.local.json');
