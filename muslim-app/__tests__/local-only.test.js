const fs = require('fs');
const path = require('path');

const APP_ROOT = path.resolve(__dirname, '..');
const RUNTIME_ROOTS = [
  path.join(APP_ROOT, 'App.js'),
  path.join(APP_ROOT, 'index.js'),
  path.join(APP_ROOT, 'app'),
];

const NETWORK_PATTERNS = [
  { name: 'fetch', expression: /\bfetch\s*\(/ },
  { name: 'XMLHttpRequest', expression: /\bXMLHttpRequest\b/ },
  { name: 'WebSocket', expression: /\bWebSocket\b/ },
  { name: 'axios', expression: /(?:from\s+|require\s*\()\s*['"]axios(?:['"/])/ },
  { name: 'remote URL', expression: /https?:\/\// },
];

const collectJavaScriptFiles = (target) => {
  const stat = fs.statSync(target);
  if (stat.isFile()) return target.endsWith('.js') ? [target] : [];

  return fs.readdirSync(target).flatMap((entry) =>
    collectJavaScriptFiles(path.join(target, entry))
  );
};

describe('local-only runtime policy', () => {
  test('application source contains no network clients or remote URLs', () => {
    const violations = RUNTIME_ROOTS
      .flatMap(collectJavaScriptFiles)
      .flatMap((file) => {
        const source = fs.readFileSync(file, 'utf8');
        return NETWORK_PATTERNS
          .filter(({ expression }) => expression.test(source))
          .map(({ name }) => `${path.relative(APP_ROOT, file)}: ${name}`);
      });

    expect(violations).toEqual([]);
  });
});
