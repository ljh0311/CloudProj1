const fs = require('fs');
const path = require('path');

/**
 * Emails to reset via RESET_USER_EMAILS (comma-separated) or RESET_USER_EMAILS_FILE (JSON array).
 * @returns {string[]}
 */
function resolveResetEmails() {
  const envList = process.env.RESET_USER_EMAILS;
  if (envList && String(envList).trim()) {
    return String(envList)
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);
  }

  const filePath = process.env.RESET_USER_EMAILS_FILE;
  if (filePath) {
    const abs = path.isAbsolute(filePath)
      ? filePath
      : path.join(process.cwd(), filePath);
    if (!fs.existsSync(abs)) {
      console.error(`RESET_USER_EMAILS_FILE not found: ${abs}`);
      process.exit(1);
    }
    const parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
    if (!Array.isArray(parsed)) {
      console.error('RESET_USER_EMAILS_FILE must contain a JSON array of strings');
      process.exit(1);
    }
    return parsed.map(String).filter(Boolean);
  }

  console.error(
    'Set RESET_USER_EMAILS (comma-separated) or RESET_USER_EMAILS_FILE (path to JSON array).'
  );
  process.exit(1);
}

module.exports = { resolveResetEmails };
