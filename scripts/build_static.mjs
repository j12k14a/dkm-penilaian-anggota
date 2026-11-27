import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🔄 Preparing static export...');

// 1. Export latest MySQL data to data/members.json and data/evaluations.json
try {
  execSync('node scripts/export_mysql_to_json.mjs', { stdio: 'inherit' });
} catch (e) {
  console.log('⚠️ MySQL not reachable or offline, using existing JSON data in data/');
}

// 2. Temporarily move app/api to avoid static export conflict
const apiPath = path.resolve('app/api');
const backupPath = path.resolve('api_routes_backup');

let moved = false;
if (fs.existsSync(apiPath)) {
  fs.renameSync(apiPath, backupPath);
  moved = true;
}

try {
  console.log('🚀 Running next build with STATIC_EXPORT=true...');
  execSync('next build', {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: 'true' }
  });
  console.log('✅ Static build complete! Output is in out/');
} finally {
  // Always restore app/api
  if (moved && fs.existsSync(backupPath)) {
    fs.renameSync(backupPath, apiPath);
    console.log('📁 Restored app/api');
  }
}
