/**
 * Pre-commit Secret Scanner (Mouad.Dev Security)
 * Prevents accidental commits of API keys, private keys, or .env files.
 */
const { execSync } = require('child_process');
const fs = require('fs');

const SECRET_PATTERNS = [
  { name: 'Resend API Key', regex: /\bre_[A-Za-z0-9_]{16,}\b/ },
  { name: 'Google / Firebase API Key', regex: /\bAIza[0-9A-Za-z_-]{20,}\b/ },
  { name: 'GitHub Personal Access Token', regex: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
  { name: 'Stripe Secret Key', regex: /\b(sk|rk)_(live|test)_[0-9A-Za-z]{16,}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Hardcoded Secret Assignment', regex: /(RESEND_API_KEY|API_SECRET|PRIVATE_KEY|ALERT_TELEGRAM_BOT_TOKEN)\s*[:=]\s*['"][^'"\s]{8,}['"]/i }
];

function getFilesToScan() {
  try {
    const out = execSync('git diff --cached --name-only --diff-filter=ACMR', { encoding: 'utf8' });
    const staged = out.split(/\r?\n/).filter(Boolean);
    if (staged.length > 0) return staged;
  } catch (_) {}

  // Fallback: scan tracked files when invoked manually outside a commit
  const tracked = execSync('git ls-files', { encoding: 'utf8' });
  return tracked.split(/\r?\n/).filter(Boolean);
}

const files = getFilesToScan();
let foundIssue = false;

for (const file of files) {
  if (/^\.env(\.|$)/i.test(file) && file !== '.env.example') {
    console.error(`[SECURITY BLOCK] Refusing to commit sensitive env file: ${file}`);
    foundIssue = true;
    continue;
  }

  if (file === 'scripts/check-secrets.js' || /\.(png|jpg|jpeg|gif|webp|ico|svg|mp4)$/i.test(file)) {
    continue;
  }

  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) continue;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(line)) {
        console.error(`[SECURITY BLOCK] Potential ${pattern.name} detected in ${file}:${idx + 1}`);
        foundIssue = true;
      }
    }
  });
}

if (foundIssue) {
  console.error('\nCommit aborted. Move secrets to environment variables (.env) before committing.');
  process.exit(1);
}

console.log(`[SECURITY OK] Scanned ${files.length} file(s); no secrets found.`);
