import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const moduleUrl = new URL('../dist/src/config.js', import.meta.url).href;
const validBase = {
  DATABASE_URL: 'postgres://test:test@localhost:5432/test',
  SESSION_SECRET: 's'.repeat(64),
  APP_ORIGIN: 'https://cmis.example.org',
  MFA_ENCRYPTION_KEY: 'a'.repeat(64)
};

function loadConfig(overrides = {}, remove = []) {
  const env = { ...process.env, ...validBase, NODE_ENV: 'production', ...overrides };
  for (const key of remove) delete env[key];
  return spawnSync(process.execPath, ['--input-type=module', '-e', `import(${JSON.stringify(moduleUrl)})`], {
    cwd: process.cwd(),
    env,
    encoding: 'utf8'
  });
}

const validProduction = loadConfig();
assert.equal(validProduction.status, 0, validProduction.stderr || 'Valid production configuration should load');

const insecureOrigin = loadConfig({ APP_ORIGIN: 'http://cmis.example.org' });
assert.notEqual(insecureOrigin.status, 0, 'Production must reject HTTP APP_ORIGIN');
assert.match(insecureOrigin.stderr, /APP_ORIGIN must use HTTPS/);

const missingMfaKey = loadConfig({}, ['MFA_ENCRYPTION_KEY']);
assert.notEqual(missingMfaKey.status, 0, 'Production must reject a missing MFA encryption key');
assert.match(missingMfaKey.stderr, /MFA_ENCRYPTION_KEY must be a dedicated/);

const malformedMfaKey = loadConfig({ MFA_ENCRYPTION_KEY: 'not-a-32-byte-hex-key' });
assert.notEqual(malformedMfaKey.status, 0, 'Production must reject malformed MFA encryption keys');

const weakSessionSecret = loadConfig({ SESSION_SECRET: 'short-secret' });
assert.notEqual(weakSessionSecret.status, 0, 'Production must reject short session secrets');

const testMode = loadConfig({
  NODE_ENV: 'test',
  APP_ORIGIN: 'http://127.0.0.1:4173'
}, ['MFA_ENCRYPTION_KEY']);
assert.equal(testMode.status, 0, testMode.stderr || 'Test mode must allow local HTTP and test-only MFA key setup');

console.log('Production configuration security checks passed.');
