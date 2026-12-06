#!/usr/bin/env node
/**
 * Zero-token quality & structure verifier for cinematic-ui-kits.
 * Usage: node scripts/verify-kits.mjs [--skip-build]
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const skipBuild = process.argv.includes('--skip-build');

const KITS_ROOT = path.join(REPO_ROOT, 'kits');
const SHOWCASE_DIR = path.join(REPO_ROOT, 'showcase');
const MIN_COMPONENTS_PER_KIT = 10;

let hasError = false;
let totalKits = 0;
let totalComponents = 0;
const seenKitIds = new Set();

console.log('=== Verifying UI Kits Structure ===');

if (fs.existsSync(KITS_ROOT)) {
  const groups = fs
    .readdirSync(KITS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('group-'))
    .map((d) => d.name)
    .sort();

  for (const group of groups) {
    const groupDir = path.join(KITS_ROOT, group);
    const kits = fs
      .readdirSync(groupDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name.startsWith('kit-'))
      .map((d) => d.name)
      .sort();

    for (const kit of kits) {
      totalKits++;
      const kitDir = path.join(groupDir, kit);
      const metaPath = path.join(kitDir, 'meta.json');
      if (!fs.existsSync(metaPath)) {
        console.error(`[FAIL] Missing meta.json in kits/${group}/${kit}`);
        hasError = true;
        continue;
      }

      let meta;
      try {
        meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      } catch (err) {
        console.error(`[FAIL] Invalid JSON in kits/${group}/${kit}/meta.json: ${err.message}`);
        hasError = true;
        continue;
      }

      if (!meta.id || seenKitIds.has(meta.id)) {
        console.error(`[FAIL] Missing or duplicate kit id in kits/${group}/${kit}/meta.json`);
        hasError = true;
      } else {
        seenKitIds.add(meta.id);
      }

      const comps = Array.isArray(meta.components) ? meta.components : [];
      if (comps.length < MIN_COMPONENTS_PER_KIT) {
        console.error(
          `[FAIL] Kit ${kit} has only ${comps.length} components (minimum ${MIN_COMPONENTS_PER_KIT}).`
        );
        hasError = true;
      }

      for (const c of comps) {
        totalComponents++;
        const vPath = c.vanillaFile ? path.join(kitDir, c.vanillaFile) : null;
        const rPath = c.reactFile ? path.join(kitDir, c.reactFile) : null;
        if (!vPath || !fs.existsSync(vPath) || fs.statSync(vPath).size < 80) {
          console.error(`[FAIL] Missing or empty vanilla file for ${kit}/${c.slug}: ${c.vanillaFile}`);
          hasError = true;
        }
        if (!rPath || !fs.existsSync(rPath) || fs.statSync(rPath).size < 80) {
          console.error(`[FAIL] Missing or empty react file for ${kit}/${c.slug}: ${c.reactFile}`);
          hasError = true;
        }
      }
      console.log(`[OK] ${group}/${kit}: ${comps.length} dual-version components verified.`);
    }
  }
} else {
  console.log('[INFO] kits/ directory not created yet (bootstrap state).');
}

console.log(`\nSummary: ${totalKits} kits | ${totalComponents} dual-version components`);

// Verify showcase app build if present
const showcasePkg = path.join(SHOWCASE_DIR, 'package.json');
if (!skipBuild && fs.existsSync(showcasePkg)) {
  console.log('\n=== Building showcase/ app ===');
  try {
    execSync('npm run build', { cwd: SHOWCASE_DIR, stdio: 'inherit' });
    console.log('[OK] showcase/ build succeeded.');
  } catch {
    console.error('[FAIL] showcase/ build failed.');
    hasError = true;
  }
} else if (!fs.existsSync(showcasePkg)) {
  console.log('[INFO] showcase/package.json not created yet (bootstrap state).');
}

if (hasError) {
  console.error('\n[VERIFY-KITS FAILED]');
  process.exit(1);
}

console.log('\n[VERIFY-KITS PASSED]');
