import { execSync } from 'child_process';
import path from 'path';

console.log('🚀 Step 1: Building static export...');
execSync('node scripts/build_static.mjs', { stdio: 'inherit' });

console.log('🌐 Step 2: Deploying to Firebase Hosting...');
const firebaseBin = 'C:\\Users\\user\\AppData\\Local\\Programs\\nodejs\\node_modules\\firebase-tools\\lib\\bin\\firebase.js';

execSync(`node "${firebaseBin}" deploy --only hosting --non-interactive`, {
  stdio: 'inherit'
});

console.log('\n🎉 Deploy success! Check: https://penilaian-dkm-paramadina.web.app\n');
