// Runs after `npm install` and turns on the secret check before every commit. A copy downloaded
// as a ZIP has no Git repository; that must not stop the installation.
import { execFileSync } from 'node:child_process';

try {
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' });
} catch {
  console.log('Git topilmadi: commit oldidan kalit tekshiruvi yoqilmadi.');
}
