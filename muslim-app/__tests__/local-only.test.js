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

describe('offline-first runtime policy', () => {
  test('only the opt-in Habous timetable transport can make remote requests', () => {
    const violations = RUNTIME_ROOTS
      .flatMap(collectJavaScriptFiles)
      .flatMap((file) => {
        const source = fs.readFileSync(file, 'utf8');
        if (file === path.join(APP_ROOT, 'app/services/habousFeed.js')) {
          const urls = source.match(/https?:\/\/[^\s'"`]+/g) || [];
          return urls.filter(url => new URL(url).origin !== 'https://www.habous.gov.ma');
        }
        return NETWORK_PATTERNS
          .filter(({ expression }) => expression.test(source))
          .map(({ name }) => `${path.relative(APP_ROOT, file)}: ${name}`);
      });

    expect(violations).toEqual([]);
  });
});
