import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function configureRouter() {
  const filename = 'src/main.jsx';
  const source = readFileSync(filename, 'utf8');
  const router = '<BrowserRouter>';
  if (source.split(router).length !== 2) {
    throw new Error('Expected exactly one unprefixed BrowserRouter in the demo build');
  }
  writeFileSync(filename, source.replace(router, '<BrowserRouter basename="/demo">'));
}

function prefixApiCalls(directory) {
  const entries = readdirSync(directory, { withFileTypes: true });
  for (const entry of entries) {
    const filename = join(directory, entry.name);
    if (entry.isDirectory()) {
      prefixApiCalls(filename);
    } else if (/\.[jt]sx?$/.test(entry.name)) {
      const source = readFileSync(filename, 'utf8');
      const result = source.replace(/(["'`])\/api\//g, '$1/demo/api/');
      if (source !== result) {
        writeFileSync(filename, result);
      }
    }
  }
}

configureRouter();
prefixApiCalls('src');
