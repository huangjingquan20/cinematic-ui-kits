import type { CanvasTheme } from '../types/vault';

// Matches <link ... href="...theme.css..."> regardless of attribute order, quoting, query, or self-closing slash
const THEME_LINK_RE =
  /<link\b[^>]*\bhref\s*=\s*(?:"[^"]*theme\.css(?:\?[^"]*)?"|'[^']*theme\.css(?:\?[^']*)?'|[^\s>]*theme\.css(?:\?[^\s>]*)?)[^>]*\/?>/gi;

const FULL_DOC_RE = /^\s*(?:<!doctype\s+html\b|<html\b)/i;

export function stripThemeCssLinks(html: string): string {
  return (html ?? '').replace(THEME_LINK_RE, '');
}

export function escapeStyleTagContent(css: string): string {
  // Prevent any literal </style inside CSS from prematurely terminating the <style> element
  return (css ?? '').replace(/<\/style/gi, '<\\/style');
}

function buildCanvasStyleBlock(canvasTheme: CanvasTheme): string {
  const isDark = canvasTheme === 'dark';
  const bg = isDark ? '#0b0f19' : '#f5f7fb';
  const dot = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.10)';
  const fg = isDark ? '#f1f5f9' : '#0f172a';
  const scheme = isDark ? 'dark' : 'light';

  return `<style data-showcase-canvas>
:where(*, *::before, *::after) { box-sizing: border-box; }
html[data-canvas-theme="${canvasTheme}"] {
  color-scheme: ${scheme};
  background-color: ${bg};
  height: 100%;
}
html[data-canvas-theme="${canvasTheme}"] > body {
  margin: 0;
  min-height: 100%;
  width: 100%;
  background-color: ${bg};
  background-image: radial-gradient(${dot} 1px, transparent 1px);
  background-size: 20px 20px;
  color: ${fg};
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-font-smoothing: antialiased;
}
.showcase-preview-stage {
  margin: auto;
  width: 100%;
  max-width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>`;
}

export function buildIframeSrcDoc(
  vanillaCode: string,
  themeCss: string,
  canvasTheme: CanvasTheme,
  kitMode?: 'dark' | 'light'
): string {
  const cleaned = stripThemeCssLinks(vanillaCode).trim();
  const effectiveKitMode = kitMode ?? canvasTheme;
  const canvasStyle = buildCanvasStyleBlock(canvasTheme);
  const trimmedTheme = (themeCss ?? '').trim();
  const kitThemeStyle = trimmedTheme
    ? `\n<style data-kit-theme>\n${escapeStyleTagContent(trimmedTheme)}\n</style>`
    : '';
  const injectedHead = `${canvasStyle}${kitThemeStyle}`;

  if (FULL_DOC_RE.test(cleaned)) {
    let doc = cleaned;
    if (/<html\b[^>]*>/i.test(doc)) {
      doc = doc.replace(/<html\b([^>]*)>/i, (_match, attrs: string) => {
        const strippedAttrs = attrs
          .replace(/\sdata-canvas-theme\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
          .replace(/\sdata-kit-mode\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
        return `<html${strippedAttrs} data-canvas-theme="${canvasTheme}" data-kit-mode="${effectiveKitMode}">`;
      });
    } else {
      doc = doc.replace(
        /<!doctype\s+html\s*>/i,
        (m) =>
          `${m}\n<html lang="zh-CN" data-canvas-theme="${canvasTheme}" data-kit-mode="${effectiveKitMode}">`
      );
    }

    if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, () => `${injectedHead}\n</head>`);
    } else if (/<head\b[^>]*>/i.test(doc)) {
      doc = doc.replace(/<head\b[^>]*>/i, (m) => `${m}\n${injectedHead}`);
    } else if (/<html\b[^>]*>/i.test(doc)) {
      doc = doc.replace(/<html\b[^>]*>/i, (m) => `${m}\n<head>${injectedHead}</head>`);
    } else {
      doc = `${injectedHead}\n${doc}`;
    }
    return doc;
  }

  return `<!doctype html>
<html lang="zh-CN" data-canvas-theme="${canvasTheme}" data-kit-mode="${effectiveKitMode}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${injectedHead}
</head>
<body>
<div class="showcase-preview-stage">
${cleaned}
</div>
</body>
</html>`;
}

export function buildStandaloneVanillaCode(
  vanillaCode: string,
  themeCss: string,
  kitId: string
): string {
  const cleaned = stripThemeCssLinks(vanillaCode).trim();
  const trimmedTheme = (themeCss ?? '').trim();
  if (!trimmedTheme) return cleaned;

  const marker = `/* ${kitId} theme.css */`;
  if (cleaned.includes(marker) || cleaned.includes(trimmedTheme)) {
    return cleaned;
  }

  const themeBlock = `<style>\n${marker}\n${escapeStyleTagContent(trimmedTheme)}\n</style>\n`;

  if (FULL_DOC_RE.test(cleaned) && /<\/head>/i.test(cleaned)) {
    return cleaned.replace(/<\/head>/i, () => `${themeBlock}</head>`);
  }
  return `${themeBlock}${cleaned}`;
}
