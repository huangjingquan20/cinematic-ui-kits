import { normalizeCategory } from './categories';
import type { ComponentItem, KitItem, VaultEnvelope, VaultPayload } from '../types/vault';

const SESSION_PASSCODE_KEY = 'cinematic_ui_kits_passcode';
const MIN_ITERATIONS = 100000;
const MAX_ITERATIONS = 2000000;

export class InsecureContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InsecureContextError';
  }
}

export class VaultLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VaultLoadError';
  }
}

export class WrongPasscodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WrongPasscodeError';
  }
}

export function isWebCryptoAvailable(): boolean {
  return typeof globalThis !== 'undefined' && Boolean(globalThis.crypto?.subtle);
}

export function getVaultUrl(): string {
  const base = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');
  return `${base}vault.enc.json`;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateVaultEnvelope(raw: unknown): VaultEnvelope {
  if (!isPlainRecord(raw)) {
    throw new VaultLoadError('加密数据格式无效：vault.enc.json 不是有效的 JSON 对象');
  }

  if (raw.version !== 1) {
    throw new VaultLoadError(`不支持的加密金库版本：${String(raw.version)}`);
  }
  if (raw.kdf !== 'PBKDF2') {
    throw new VaultLoadError('不支持的密钥派生算法（仅支持 PBKDF2）');
  }
  if (raw.hash !== 'SHA-256') {
    throw new VaultLoadError('不支持的哈希算法（仅支持 SHA-256）');
  }
  if (
    typeof raw.iterations !== 'number' ||
    !Number.isInteger(raw.iterations) ||
    raw.iterations < MIN_ITERATIONS ||
    raw.iterations > MAX_ITERATIONS
  ) {
    throw new VaultLoadError('PBKDF2 迭代次数超出安全允许范围');
  }
  if (raw.cipher !== 'AES-256-GCM') {
    throw new VaultLoadError('不支持的加密算法（仅支持 AES-256-GCM）');
  }
  if (raw.tagBits !== 128) {
    throw new VaultLoadError('GCM 认证标签长度无效（必须为 128 位）');
  }
  if (typeof raw.isFallback !== 'boolean') {
    throw new VaultLoadError('加密金库缺少有效的模式标识');
  }
  if (raw.hint !== null && typeof raw.hint !== 'string') {
    throw new VaultLoadError('加密金库提示字段格式无效');
  }
  if (typeof raw.salt !== 'string' || raw.salt.trim().length === 0) {
    throw new VaultLoadError('加密金库缺少有效的 salt');
  }
  if (typeof raw.iv !== 'string' || raw.iv.trim().length === 0) {
    throw new VaultLoadError('加密金库缺少有效的 iv');
  }
  if (typeof raw.ciphertext !== 'string' || raw.ciphertext.trim().length === 0) {
    throw new VaultLoadError('加密金库缺少有效的密文数据');
  }

  return {
    version: 1,
    kdf: 'PBKDF2',
    hash: 'SHA-256',
    iterations: raw.iterations,
    cipher: 'AES-256-GCM',
    tagBits: 128,
    isFallback: raw.isFallback,
    hint: raw.hint,
    salt: raw.salt,
    iv: raw.iv,
    ciphertext: raw.ciphertext,
  };
}

export async function fetchVault(): Promise<VaultEnvelope> {
  const url = getVaultUrl();
  let response: Response;
  try {
    response = await fetch(url, { cache: 'no-store' });
  } catch {
    throw new VaultLoadError('无法连接并加载加密金库 vault.enc.json，请检查网络或部署路径');
  }

  if (!response.ok) {
    throw new VaultLoadError(`加载加密金库失败（HTTP ${response.status}）`);
  }

  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    throw new VaultLoadError('vault.enc.json 响应不是合法的 JSON 数据');
  }

  return validateVaultEnvelope(parsed);
}

function decodeBase64ToBuffer(b64: string, fieldName: string): ArrayBuffer {
  let binary: string;
  try {
    binary = atob(b64);
  } catch {
    throw new VaultLoadError(`加密金库字段 "${fieldName}" 的 Base64 编码无效`);
  }
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

function normalizeDecodedPayload(raw: unknown): VaultPayload {
  if (!isPlainRecord(raw) || raw.version !== 1 || !Array.isArray(raw.kits)) {
    throw new VaultLoadError('解密后的组件库数据结构异常');
  }

  const kits: KitItem[] = [];
  let totalComponents = 0;

  for (const rawKit of raw.kits) {
    if (!isPlainRecord(rawKit)) continue;
    const kitId = typeof rawKit.id === 'string' && rawKit.id.trim() ? rawKit.id.trim() : '';
    if (!kitId) continue;

    const rawComponents = Array.isArray(rawKit.components) ? rawKit.components : [];
    const components: ComponentItem[] = [];

    for (const rawComp of rawComponents) {
      if (!isPlainRecord(rawComp)) continue;
      const slug =
        typeof rawComp.slug === 'string' && rawComp.slug.trim() ? rawComp.slug.trim() : '';
      if (!slug) continue;

      const rawCat = typeof rawComp.category === 'string' ? rawComp.category : '';
      const rawCanonical =
        typeof rawComp.canonicalCategory === 'string' ? rawComp.canonicalCategory : '';

      components.push({
        slug,
        name:
          typeof rawComp.name === 'string' && rawComp.name.trim() ? rawComp.name.trim() : slug,
        nameEn: typeof rawComp.nameEn === 'string' ? rawComp.nameEn : '',
        description: typeof rawComp.description === 'string' ? rawComp.description : '',
        category: rawCat,
        canonicalCategory: normalizeCategory(rawCanonical || rawCat, slug),
        vanillaFile: typeof rawComp.vanillaFile === 'string' ? rawComp.vanillaFile : '',
        reactFile: typeof rawComp.reactFile === 'string' ? rawComp.reactFile : '',
        vanillaCode: typeof rawComp.vanillaCode === 'string' ? rawComp.vanillaCode : '',
        reactCode: typeof rawComp.reactCode === 'string' ? rawComp.reactCode : '',
      });
      totalComponents++;
    }

    const rawPalette = isPlainRecord(rawKit.palette) ? rawKit.palette : {};
    const palette: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(rawPalette)) {
      if (typeof v === 'string') {
        palette[k] = v;
      }
    }

    kits.push({
      id: kitId,
      name: typeof rawKit.name === 'string' && rawKit.name.trim() ? rawKit.name.trim() : kitId,
      nameEn: typeof rawKit.nameEn === 'string' ? rawKit.nameEn : '',
      group: typeof rawKit.group === 'string' && rawKit.group.trim() ? rawKit.group.trim() : '',
      mode: rawKit.mode === 'light' ? 'light' : 'dark',
      scenes: Array.isArray(rawKit.scenes)
        ? rawKit.scenes.filter((s): s is string => typeof s === 'string')
        : [],
      styleTags: Array.isArray(rawKit.styleTags)
        ? rawKit.styleTags.filter((s): s is string => typeof s === 'string')
        : [],
      description: typeof rawKit.description === 'string' ? rawKit.description : '',
      cssPrefix: typeof rawKit.cssPrefix === 'string' ? rawKit.cssPrefix : '',
      palette: {
        bg: palette.bg || '#0b0f19',
        surface: palette.surface || '#111827',
        accent: palette.accent || '#d8b878',
        text: palette.text || '#f8fafc',
        ...palette,
      },
      themeCss: typeof rawKit.themeCss === 'string' ? rawKit.themeCss : '',
      reactIndex: typeof rawKit.reactIndex === 'string' ? rawKit.reactIndex : '',
      components,
    });
  }

  return {
    version: 1,
    generatedAt: typeof raw.generatedAt === 'string' ? raw.generatedAt : undefined,
    stats: {
      kitCount: kits.length,
      componentCount: totalComponents,
    },
    kits,
  };
}

export async function decryptVault(
  envelope: VaultEnvelope,
  passcode: string
): Promise<VaultPayload> {
  if (!isWebCryptoAvailable()) {
    throw new InsecureContextError(
      '当前页面非安全上下文，无法启用 Web Crypto 解密。请通过 HTTPS 或 localhost / 127.0.0.1 访问。'
    );
  }

  const validEnvelope = validateVaultEnvelope(envelope);
  const saltBuf = decodeBase64ToBuffer(validEnvelope.salt, 'salt');
  const ivBuf = decodeBase64ToBuffer(validEnvelope.iv, 'iv');
  const ctBuf = decodeBase64ToBuffer(validEnvelope.ciphertext, 'ciphertext');

  if (saltBuf.byteLength < 16) {
    throw new VaultLoadError('加密金库 salt 长度不足 16 字节');
  }
  if (ivBuf.byteLength !== 12) {
    throw new VaultLoadError('加密金库 IV 长度必须为 12 字节');
  }
  if (ctBuf.byteLength < validEnvelope.tagBits / 8) {
    throw new VaultLoadError('加密金库密文长度异常');
  }

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuf,
      iterations: validEnvelope.iterations,
      hash: validEnvelope.hash,
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  let plainBuf: ArrayBuffer;
  try {
    plainBuf = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: ivBuf,
        tagLength: validEnvelope.tagBits,
      },
      aesKey,
      ctBuf
    );
  } catch (err) {
    const errName = (err as { name?: string } | null)?.name;
    if (errName === 'OperationError') {
      throw new WrongPasscodeError('访问口令不正确，无法解密组件库');
    }
    throw new VaultLoadError('解密过程发生异常，请刷新页面后重试');
  }

  let decodedText: string;
  try {
    decodedText = new TextDecoder('utf-8', { fatal: true }).decode(plainBuf);
  } catch {
    throw new VaultLoadError('解密结果 UTF-8 编码损坏');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedText);
  } catch {
    throw new VaultLoadError('解密后的 JSON 内容无法解析');
  }

  return normalizeDecodedPayload(parsed);
}

export function readSessionPasscode(): string | null {
  try {
    const saved = window.sessionStorage.getItem(SESSION_PASSCODE_KEY);
    return saved && saved.length > 0 ? saved : null;
  } catch {
    return null;
  }
}

export function writeSessionPasscode(passcode: string): void {
  try {
    window.sessionStorage.setItem(SESSION_PASSCODE_KEY, passcode);
  } catch {
    // Gracefully ignore when sessionStorage is disabled (e.g. private browsing)
  }
}

export function clearSessionPasscode(): void {
  try {
    window.sessionStorage.removeItem(SESSION_PASSCODE_KEY);
  } catch {
    // Gracefully ignore when sessionStorage is disabled
  }
}
