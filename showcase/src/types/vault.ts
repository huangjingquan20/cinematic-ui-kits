export type KitGroupId =
  | 'group-a-tech'
  | 'group-b-editorial'
  | 'group-c-playful'
  | 'group-d-heritage';

export type SceneId = 'ecommerce' | 'showcase';
export type SceneFilter = 'all' | SceneId;
export type ViewMode = 'kits' | 'category';
export type CanvasTheme = 'dark' | 'light';

export type CanonicalCategoryId =
  | 'navbar'
  | 'buttons'
  | 'card'
  | 'pricing'
  | 'tabs'
  | 'metrics'
  | 'marquee'
  | 'compare'
  | 'accordion'
  | 'feedback';

export interface VaultEnvelope {
  version: number;
  kdf: 'PBKDF2';
  hash: 'SHA-256';
  iterations: number;
  cipher: 'AES-256-GCM';
  tagBits: 128;
  isFallback: boolean;
  hint: string | null;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface KitPalette {
  bg: string;
  surface: string;
  accent: string;
  text: string;
  accentAlt?: string;
  border?: string;
  muted?: string;
  [key: string]: string | undefined;
}

export interface ComponentItem {
  slug: string;
  name: string;
  nameEn?: string;
  description?: string;
  category: string;
  canonicalCategory: string;
  vanillaFile: string;
  reactFile: string;
  vanillaCode: string;
  reactCode: string;
}

export interface KitItem {
  id: string;
  name: string;
  nameEn?: string;
  group: KitGroupId | string;
  mode: 'dark' | 'light';
  scenes: string[];
  styleTags: string[];
  description?: string;
  cssPrefix?: string;
  palette: KitPalette;
  themeCss: string;
  reactIndex?: string;
  components: ComponentItem[];
}

export interface VaultStats {
  kitCount: number;
  componentCount: number;
}

export interface VaultPayload {
  version: number;
  generatedAt?: string;
  stats: VaultStats;
  kits: KitItem[];
}

export interface ToastMessage {
  id: number;
  text: string;
  variant: 'success' | 'info' | 'error';
}
