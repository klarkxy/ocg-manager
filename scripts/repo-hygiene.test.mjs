import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function walkFiles(dir, predicate, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, predicate, out);
    else if (predicate(full, entry.name)) out.push(full);
  }
  return out;
}

test('frontend src/ never calls Tauri invoke()', () => {
  const files = walkFiles(resolve(ROOT, 'src'), (_, name) => /\.(ts|tsx|vue|js|mjs)$/.test(name));
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /@tauri-apps\/api\/core['"][\s\S]*\binvoke\b/, `${file} must not use Tauri invoke()`);
  }
});

test('src/styles/tailwind.css never imports Tailwind preflight', () => {
  const cssPath = resolve(ROOT, 'src/styles/tailwind.css');
  if (existsSync(cssPath)) {
    const css = readFileSync(cssPath, 'utf8');
    assert.doesNotMatch(css, /tailwindcss\/preflight/, 'tailwind.css must not import preflight');
  }
});

test('top-level READMEs and AGENTS.md have no broken relative links', () => {
  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)\)/g;
  for (const rel of ['README.md', 'README.zh-CN.md', 'AGENTS.md']) {
    const abs = resolve(ROOT, rel);
    const text = readFileSync(abs, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const m of text.matchAll(linkRe)) {
      const target = m[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const filePart = target.split('#')[0];
      if (!filePart) continue;
      assert.ok(existsSync(resolve(dirname(abs), filePart)), `${rel}: broken relative link -> ${target}`);
    }
  }
});
