import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import { attr, nodes, inlineScripts } from './html.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const asset = path => {
  const url = new URL(path, 'https://portfolio.test/');
  assert.equal(url.origin, 'https://portfolio.test', `Not a local asset: ${path}`);
  const target = new URL('.' + decodeURIComponent(url.pathname), publicRoot);
  assert.ok(target.href.startsWith(publicRoot.href), `Unsafe asset path: ${path}`);
  assert.ok(statSync(target).isFile(), `Missing asset: ${path}`);
  return readFileSync(target);
};
const data = (file, key) => {
  const window = {};
  runInNewContext(asset(file).toString('utf8'), { window }, { timeout: 1000 });
  assert.ok(Array.isArray(window[key]) && window[key].length > 0, key);
  return window[key];
};
const https = value => {
  assert.ok(value, 'Verification URL is required');
  assert.equal(new URL(value).protocol, 'https:');
};
const unique = values => assert.equal(new Set(values).size, values.length, 'Duplicate value');
const image = path => {
  const bytes = asset(path);
  if (path.endsWith('.png')) assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
  else if (path.endsWith('.webp')) {
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', path);
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', path);
  } else assert.fail(`Unexpected certificate image format: ${path}`);
};

test('canonical HTML has unique IDs and valid section/navigation anchors', () => {
  const ids = nodes.map(node => attr(node, 'id')).filter(Boolean);
  unique(ids);
  for (const name of ['main-content', 'about', 'experience', 'work', 'education', 'certifications', 'publications', 'contact']) assert.ok(ids.includes(name), name);
  for (const node of nodes) {
    const href = attr(node, 'href');
    if (href?.startsWith('#') && href.length > 1) assert.ok(ids.includes(decodeURIComponent(href.slice(1))), href);
  }
  assert.ok(inlineScripts.length > 0);
  assert.equal(nodes.filter(node => node.tagName === 'iframe').length, 0);
});

test('every local HTML asset exists, including résumé and social images', () => {
  for (const node of nodes) {
    const path = attr(node, 'src') ?? (node.tagName === 'link' || node.tagName === 'a' ? attr(node, 'href') : undefined);
    if (path && !path.startsWith('#') && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path) && path !== '/') asset(path);
    if (node.tagName === 'meta' && /^(og:image|twitter:image)$/.test(attr(node, 'property') ?? attr(node, 'name') ?? '')) {
      const value = attr(node, 'content');
      if (value) asset(new URL(value, 'https://portfolio.test').pathname);
    }
  }
  assert.equal(asset('resume.pdf').subarray(0, 5).toString(), '%PDF-');
});

test('certificate data has unique titles, secure verification URLs and real images/previews', () => {
  const records = data('certifications.js', 'PORTFOLIO_CERTIFICATIONS');
  unique(records.map(item => item.title));
  unique(records.map(item => item.url));
  for (const record of records) {
    for (const field of ['title', 'issuer', 'date', 'image']) assert.ok(record[field]?.trim(), `Missing ${field}`);
    https(record.url);
    image(record.image);
    image(record.image.replace(/\.png$/, '.webp'));
  }
});

test('publication data has unique HTTPS Medium links and useful descriptions', () => {
  const records = data('publications.js', 'PORTFOLIO_PUBLICATIONS');
  unique(records.map(item => item.title));
  unique(records.map(item => item.url));
  for (const record of records) {
    assert.ok(record.title?.trim() && record.summary?.trim());
    https(record.url);
    assert.equal(new URL(record.url).hostname, 'medium.com');
  }
});

test('career timeline accurately distinguishes the FanBudget transfer from Efito promotions', () => {
  const hasClass = (node, className) => (attr(node, 'class') ?? '').split(/\s+/).includes(className);
  const roles = nodes.filter(node => node.tagName === 'article' && hasClass(node, 'career-role'));
  assert.equal(roles.length, 4, 'Each CV employment period must have its own role');
  const content = node => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(content).join(' ')).trim();
  const expected = [
    ['FanBudget (Pvt) Ltd.', 'Software Engineer', 'May 2026 — Present · Remote'],
    ['Efito Solutions (Pvt) Ltd.', 'Software Engineer', 'Feb 2026 — Apr 2026 · Remote'],
    ['Efito Solutions (Pvt) Ltd.', 'Associate Software Engineer', 'Feb 2024 — Feb 2026 · Remote'],
    ['Efito Solutions (Pvt) Ltd.', 'Trainee Software Engineer', 'Feb 2023 — Feb 2024 · Remote'],
  ];
  for (const [index, role] of roles.entries()) {
    for (const value of expected[index]) assert.ok(content(role).includes(value), value);
    assert.equal(hasClass(role, 'current-role'), index === 0);
  }
  const about = nodes.find(node => attr(node, 'id') === 'about');
  assert.ok(content(about).includes('transferring to FanBudget (Pvt) Ltd. in May 2026'));
  const skills = nodes.find(node => attr(node, 'id') === 'skills');
  for (const value of ['JavaScript', 'C# (Foundational)', 'HTML', 'CSS', 'Visual Studio Code', 'Android Studio']) {
    assert.ok(content(skills).includes(value), value);
  }
  const work = nodes.find(node => attr(node, 'id') === 'work');
  assert.ok(content(work).includes('GitHub REST API'));
  const links = nodes.filter(node => node.tagName === 'a').map(node => attr(node, 'href'));
  for (const link of ['https://contextpulse-dev.vercel.app/', 'https://github.com/udeshikanimali/vetconnect-app', 'https://github.com/udeshikanimali/HealthSpace']) {
    assert.ok(links.includes(link), link);
  }
});
