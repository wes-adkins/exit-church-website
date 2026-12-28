// Runs after every build. Stops it if a page has something the security rules in public/_headers would block,
// because in a browser that part of the page would quietly not work.
import fs from 'node:fs';

const checks = [
  // Structured data for search engines isn't a script that runs, so it's allowed.
  [/<script(?![^>]*\ssrc=)(?![^>]*type="?application\/ld\+json)[^>]*>/gi, 'a script written into the page (use a <script> without is:inline)'],
  [/<style[\s>]/gi, 'styles written into the page'],
  [/<[a-z][^>]*\sstyle=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, 'a style attribute (use a class)'],
  [/<[a-z][^>]*\son[a-z]+=["'][^>]*/gi, 'an on… attribute (use addEventListener)'],
  [/<(?:script|img|source|video|audio|iframe|embed)\b[^>]*\ssrc(?:set)?="?(?:https?:)?\/\/[^>]*/gi, 'something loaded from another website (allow it in public/_headers first)'],
  [/<iframe\b[^>]*/gi, 'a frame (allow it in public/_headers first)'],
];

const problems = [];
for (const file of fs.readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(`dist/${file}`, 'utf8');
  for (const [pattern, what] of checks) for (const [found] of html.matchAll(pattern)) problems.push(`${file}: ${what}\n    ${found.slice(0, 140)}`);
}
if (problems.length) {
  console.error(`The security rules would block these:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('Security rules: nothing on the pages would be blocked.');
