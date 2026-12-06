#!/usr/bin/env node
/**
 * Build-time encrypted registry generator for Cinematic UI Kits Showcase.
 * Scans ../kits/group-star/kit-star, aggregates meta.json + vanilla + react source files,
 * and encrypts the full JSON payload with PBKDF2-HMAC-SHA256 (100,000 iterations) + AES-256-GCM
 * into showcase/public/vault.enc.json.
 *
 * Node 20.0+ compatible pure ESM (zero third-party dependencies).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SHOWCASE_ROOT = path.resolve(__dirname, '..');
const KITS_ROOT = path.resolve(SHOWCASE_ROOT, '../kits');
const OUT_FILE = path.resolve(SHOWCASE_ROOT, 'public/vault.enc.json');
const CATEGORY_MAP_FILE = path.resolve(SHOWCASE_ROOT, 'src/lib/categoryMap.json');

const PBKDF2_ITERATIONS = 100000;
const KEY_BYTES = 32;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;

const FALLBACK_PASSCODE = 'uikits2026';
const FALLBACK_HINT = '本地演示模式 · 默认占位口令：uikits2026';

const lexSort = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function loadCategoryNormalizer() {
  const rawMap = JSON.parse(fs.readFileSync(CATEGORY_MAP_FILE, 'utf8'));
  const exactAliasToId = new Map();
  const aliasesById = new Map();

  for (const cat of rawMap.categories) {
    const aliasSet = new Set();
    for (const alias of cat.aliases) {
      const normalized = sanitizeCategoryToken(alias);
      if (normalized) {
        exactAliasToId.set(normalized, cat.id);
        aliasSet.add(normalized);
      }
    }
    aliasesById.set(cat.id, aliasSet);
  }

  const tokenPriority = Array.isArray(rawMap.tokenPriority)
    ? rawMap.tokenPriority
    : rawMap.categories.map((c) => c.id);

  function matchByTokens(sanitized) {
    if (!sanitized) return null;
    const tokens = sanitized.split('-').filter(Boolean);
    if (tokens.length === 0) return null;
    for (const catId of tokenPriority) {
      const aliasSet = aliasesById.get(catId);
      if (!aliasSet) continue;
      for (const token of tokens) {
        if (aliasSet.has(token)) {
          return catId;
        }
      }
    }
    return null;
  }

  return function normalizeCategory(category, slug) {
    const cleanCat = sanitizeCategoryToken(category);
    const cleanSlug = sanitizeCategoryToken(slug);

    if (cleanCat && exactAliasToId.has(cleanCat)) {
      return exactAliasToId.get(cleanCat);
    }
    if (cleanSlug && exactAliasToId.has(cleanSlug)) {
      return exactAliasToId.get(cleanSlug);
    }

    const byCatToken = matchByTokens(cleanCat);
    if (byCatToken) return byCatToken;

    const bySlugToken = matchByTokens(cleanSlug);
    if (bySlugToken) return bySlugToken;

    return cleanCat || 'other';
  };
}

function sanitizeCategoryToken(value) {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Safely resolve a file relative to a kit directory, blocking path traversal,
 * null bytes, absolute paths, sibling-prefix escapes, symlinks escaping the kit,
 * and non-regular files.
 */
function resolveSafeKitFile(kitDirReal, relPath, label, { required = true } = {}) {
  if (typeof relPath !== 'string' || relPath.trim().length === 0) {
    if (!required) return null;
    throw new Error(`[vault] Invalid empty file path for ${label}`);
  }
  if (relPath.includes('\0')) {
    throw new Error(`[vault] Null byte in file path for ${label}`);
  }
  if (relPath.includes('\\')) {
    throw new Error(`[vault] Backslash path separator forbidden for ${label}: ${relPath}`);
  }
  if (path.isAbsolute(relPath)) {
    throw new Error(`[vault] Absolute file path forbidden for ${label}: ${relPath}`);
  }

  const resolved = path.resolve(kitDirReal, relPath);
  const rel = path.relative(kitDirReal, resolved);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`[vault] Path traversal blocked for ${label}: ${relPath}`);
  }

  if (!fs.existsSync(resolved)) {
    if (!required) return null;
    throw new Error(`[vault] Declared file not found for ${label}: ${relPath}`);
  }

  const realTarget = fs.realpathSync(resolved);
  const realRel = path.relative(kitDirReal, realTarget);
  if (realRel === '' || realRel.startsWith('..') || path.isAbsolute(realRel)) {
    throw new Error(`[vault] Symlink escape blocked for ${label}: ${relPath}`);
  }

  const stat = fs.statSync(realTarget);
  if (!stat.isFile()) {
    throw new Error(`[vault] Declared path is not a regular file for ${label}: ${relPath}`);
  }

  return realTarget;
}

function collectKits(normalizeCategory) {
  if (!fs.existsSync(KITS_ROOT)) {
    return { kits: [], componentCount: 0 };
  }

  const kitsStat = fs.statSync(KITS_ROOT);
  if (!kitsStat.isDirectory()) {
    throw new Error('[vault] ../kits exists but is not a directory');
  }

  const groupNames = fs
    .readdirSync(KITS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('group-'))
    .map((entry) => entry.name)
    .sort(lexSort);

  const kits = [];
  const seenKitIds = new Set();
  let componentCount = 0;

  for (const groupName of groupNames) {
    const groupDir = path.join(KITS_ROOT, groupName);
    const kitNames = fs
      .readdirSync(groupDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith('kit-'))
      .map((entry) => entry.name)
      .sort(lexSort);

    for (const kitName of kitNames) {
      const kitDir = path.join(groupDir, kitName);
      const kitDirReal = fs.realpathSync(kitDir);
      const kitLabel = `${groupName}/${kitName}`;

      const metaFile = resolveSafeKitFile(kitDirReal, 'meta.json', `${kitLabel}/meta.json`, {
        required: true,
      });

      let meta;
      try {
        meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      } catch (err) {
        throw new Error(`[vault] Malformed JSON in ${kitLabel}/meta.json: ${err.message}`);
      }

      if (!isPlainObject(meta)) {
        throw new Error(`[vault] Root of ${kitLabel}/meta.json must be a JSON object`);
      }

      if (typeof meta.id !== 'string' || meta.id.trim().length === 0) {
        throw new Error(`[vault] Missing non-empty string "id" in ${kitLabel}/meta.json`);
      }
      const kitId = meta.id.trim();
      if (seenKitIds.has(kitId)) {
        throw new Error(`[vault] Duplicate kit id "${kitId}" encountered at ${kitLabel}`);
      }
      seenKitIds.add(kitId);

      if (!Array.isArray(meta.components)) {
        throw new Error(`[vault] Missing array "components" in ${kitLabel}/meta.json`);
      }

      const themeCssFile = resolveSafeKitFile(
        kitDirReal,
        'vanilla/theme.css',
        `${kitLabel}/vanilla/theme.css`,
        { required: false }
      );
      const themeCss = themeCssFile ? fs.readFileSync(themeCssFile, 'utf8') : '';

      const reactIndexFile = resolveSafeKitFile(
        kitDirReal,
        'react/index.ts',
        `${kitLabel}/react/index.ts`,
        { required: false }
      );
      const reactIndex = reactIndexFile ? fs.readFileSync(reactIndexFile, 'utf8') : '';

      const seenSlugs = new Set();
      const components = [];

      for (let i = 0; i < meta.components.length; i++) {
        const comp = meta.components[i];
        const compLabel = `${kitLabel}/meta.json#components[${i}]`;
        if (!isPlainObject(comp)) {
          throw new Error(`[vault] Component entry must be an object at ${compLabel}`);
        }

        if (typeof comp.slug !== 'string' || comp.slug.trim().length === 0) {
          throw new Error(`[vault] Missing non-empty string "slug" at ${compLabel}`);
        }
        const slug = comp.slug.trim();
        if (seenSlugs.has(slug)) {
          throw new Error(`[vault] Duplicate component slug "${slug}" in kit "${kitId}"`);
        }
        seenSlugs.add(slug);

        const vanillaPath = resolveSafeKitFile(
          kitDirReal,
          comp.vanillaFile,
          `${kitLabel}/${slug} vanillaFile`,
          { required: true }
        );
        const reactPath = resolveSafeKitFile(
          kitDirReal,
          comp.reactFile,
          `${kitLabel}/${slug} reactFile`,
          { required: true }
        );

        const vanillaCode = fs.readFileSync(vanillaPath, 'utf8');
        const reactCode = fs.readFileSync(reactPath, 'utf8');
        const rawCategory = typeof comp.category === 'string' ? comp.category : '';
        const canonicalCategory = normalizeCategory(rawCategory, slug);

        components.push({
          slug,
          name: typeof comp.name === 'string' && comp.name.trim() ? comp.name.trim() : slug,
          nameEn: typeof comp.nameEn === 'string' ? comp.nameEn.trim() : '',
          description: typeof comp.description === 'string' ? comp.description.trim() : '',
          category: rawCategory,
          canonicalCategory,
          vanillaFile: comp.vanillaFile,
          reactFile: comp.reactFile,
          vanillaCode,
          reactCode,
        });
        componentCount++;
      }

      const rawPalette = isPlainObject(meta.palette) ? meta.palette : {};
      const sanitizedPalette = {};
      for (const [k, v] of Object.entries(rawPalette)) {
        if (typeof v === 'string') {
          sanitizedPalette[k] = v;
        }
      }

      kits.push({
        id: kitId,
        name: typeof meta.name === 'string' && meta.name.trim() ? meta.name.trim() : kitId,
        nameEn: typeof meta.nameEn === 'string' && meta.nameEn.trim() ? meta.nameEn.trim() : kitId,
        group: typeof meta.group === 'string' && meta.group.trim() ? meta.group.trim() : groupName,
        mode: meta.mode === 'light' ? 'light' : 'dark',
        scenes: Array.isArray(meta.scenes)
          ? meta.scenes.filter((s) => typeof s === 'string' && s.trim().length > 0)
          : [],
        styleTags: Array.isArray(meta.styleTags)
          ? meta.styleTags.filter((s) => typeof s === 'string' && s.trim().length > 0)
          : [],
        description: typeof meta.description === 'string' ? meta.description.trim() : '',
        cssPrefix: typeof meta.cssPrefix === 'string' ? meta.cssPrefix.trim() : '',
        palette: {
          bg: sanitizedPalette.bg || '#0b0f19',
          surface: sanitizedPalette.surface || '#111827',
          accent: sanitizedPalette.accent || '#d8b878',
          text: sanitizedPalette.text || '#f8fafc',
          ...sanitizedPalette,
        },
        themeCss,
        reactIndex,
        components,
      });
    }
  }

  return { kits, componentCount };
}

function buildEncryptedVault() {
  const normalizeCategory = loadCategoryNormalizer();
  const { kits, componentCount } = collectKits(normalizeCategory);

  const payload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    stats: {
      kitCount: kits.length,
      componentCount,
    },
    kits,
  };

  const rawEnvPasscode = (process.env.VITE_SITE_PASSCODE ?? '').trim();
  const isFallback = rawEnvPasscode.length === 0;
  const passcode = isFallback ? FALLBACK_PASSCODE : rawEnvPasscode;

  const salt = crypto.randomBytes(SALT_BYTES);
  const iv = crypto.randomBytes(IV_BYTES);
  const derivedKey = crypto.pbkdf2Sync(
    Buffer.from(passcode, 'utf8'),
    salt,
    PBKDF2_ITERATIONS,
    KEY_BYTES,
    'sha256'
  );

  const cipher = crypto.createCipheriv('aes-256-gcm', derivedKey, iv, {
    authTagLength: AUTH_TAG_BYTES,
  });
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const envelope = {
    version: 1,
    kdf: 'PBKDF2',
    hash: 'SHA-256',
    iterations: PBKDF2_ITERATIONS,
    cipher: 'AES-256-GCM',
    tagBits: AUTH_TAG_BYTES * 8,
    isFallback,
    hint: isFallback ? FALLBACK_HINT : null,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ciphertext: Buffer.concat([encrypted, authTag]).toString('base64'),
  };

  const outJson = `${JSON.stringify(envelope, null, 2)}\n`;
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  // Write directly to public/vault.enc.json without creating temp files in public/
  fs.writeFileSync(OUT_FILE, outJson, 'utf8');

  console.log(
    `[vault] Built public/vault.enc.json (${Buffer.byteLength(outJson, 'utf8')} bytes | ${kits.length} kits | ${componentCount} components | mode=${isFallback ? 'fallback-demo' : 'custom-env'})`
  );
}

buildEncryptedVault();
