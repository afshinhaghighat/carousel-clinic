#!/usr/bin/env node
// Install smoke test: pack the library, install the tarball into a clean
// throwaway project, then type-check, import (ESM + CJS) and server-render it.
import { execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

if (!existsSync(join(root, 'dist/index.js'))) run('npm run build', root);
const tarball = execSync('npm pack --silent', { cwd: root }).toString().trim().split('\n').pop();
const tgz = join(root, tarball);
const dir = mkdtempSync(join(tmpdir(), 'carousel-clinic-smoke-'));
console.log(`\n▸ clean consumer in ${dir}`);

try {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'smoke', private: true, type: 'module' }, null, 2));
  run(`npm install --no-audit --no-fund --silent ${tgz} react react-dom typescript @types/react @types/react-dom`, dir);

  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({ compilerOptions: { strict: true, jsx: 'react-jsx', module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2022', noEmit: true, skipLibCheck: false } }),
  );
  writeFileSync(
    join(dir, 'app.tsx'),
    `import { useRef } from 'react';
import { Carousel, type CarouselHandle, type SlideChangeEvent } from 'carousel-clinic';

export function App() {
  const ref = useRef<CarouselHandle>(null);
  const onChange = (e: SlideChangeEvent) => console.log(e.index, e.reason);
  return (
    <Carousel ref={ref} label="Smoke" autoplay={{ interval: 4000 }} loop onSlideChange={onChange}>
      <Carousel.Slide id="a">A</Carousel.Slide>
      <Carousel.Slide id="b" width="80%">B</Carousel.Slide>
    </Carousel>
  );
}
`,
  );
  run('npx tsc -p .', dir);
  console.log('✓ types resolve in a strict NodeNext project');

  writeFileSync(
    join(dir, 'render.mjs'),
    `import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Carousel } from 'carousel-clinic';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const cjs = require('carousel-clinic');
if (typeof cjs.Carousel?.Slide !== 'function') throw new Error('CJS export missing');
const css = require.resolve('carousel-clinic/styles.css');
if (!existsSync(css)) throw new Error('styles.css missing');
const html = renderToString(h(Carousel, { label: 'Smoke' }, h(Carousel.Slide, { id: 'a' }, 'A'), h(Carousel.Slide, { id: 'b' }, 'B')));
if (!html.includes('aria-roledescription="carousel"')) throw new Error('unexpected markup');
console.log(html.slice(0, 120) + '…');
`,
  );
  run('node render.mjs', dir);
  console.log('✓ ESM import, CJS require, styles.css export and SSR all work\n');
} finally {
  rmSync(dir, { recursive: true, force: true });
  rmSync(tgz, { force: true });
}
