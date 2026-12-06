import type { ReactNode } from 'react';

const MAX_HIGHLIGHT_CHARS = 120_000;

// Linear-time master tokenizers (no nested quantifiers, zero innerHTML)
const TSX_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(<\/?[A-Za-z][A-Za-z0-9._-]*)|(\b(?:import|export|from|default|const|let|var|function|return|interface|type|extends|implements|if|else|for|while|switch|case|break|continue|try|catch|finally|throw|new|typeof|keyof|readonly|as|async|await|true|false|null|undefined|void)\b)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw)?\b)/g;

const CSS_TOKEN_RE =
  /(\/\*[\s\S]*?\*\/)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|(@[a-zA-Z-]+)|(--[a-zA-Z0-9-]+)|([a-zA-Z-]+(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw|fr)?\b)/g;

const HTML_SECTION_RE =
  /(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi;

const HTML_MARKUP_RE =
  /(<!--[\s\S]*?-->)|(<\/?[A-Za-z][A-Za-z0-9:-]*|\/>|>)|(\s+[A-Za-z_:][A-Za-z0-9_.:-]*)(?=\s*=|\s|\/?>)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')/g;

export function highlightTsx(code: string, keyPrefix = 'tsx'): ReactNode[] {
  if (code.length > MAX_HIGHLIGHT_CHARS) {
    return [code];
  }

  const nodes: ReactNode[] = [];
  TSX_TOKEN_RE.lastIndex = 0;
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = TSX_TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }

    const token = match[0];
    let cls = '';
    if (match[1]) cls = 'tok-comment';
    else if (match[2]) cls = 'tok-string';
    else if (match[3]) cls = 'tok-tag';
    else if (match[4]) cls = 'tok-keyword';
    else if (match[5]) cls = 'tok-number';

    if (cls) {
      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className={cls}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = TSX_TOKEN_RE.lastIndex;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }
  return nodes;
}

export function highlightCss(css: string, keyPrefix = 'css'): ReactNode[] {
  if (css.length > MAX_HIGHLIGHT_CHARS) {
    return [css];
  }

  const nodes: ReactNode[] = [];
  CSS_TOKEN_RE.lastIndex = 0;
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = CSS_TOKEN_RE.exec(css)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(css.slice(lastIndex, match.index));
    }

    const token = match[0];
    let cls = '';
    if (match[1]) cls = 'tok-comment';
    else if (match[2]) cls = 'tok-string';
    else if (match[3]) cls = 'tok-keyword';
    else if (match[4]) cls = 'tok-var';
    else if (match[5]) cls = 'tok-prop';
    else if (match[6]) cls = 'tok-number';

    if (cls) {
      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className={cls}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = CSS_TOKEN_RE.lastIndex;
  }

  if (lastIndex < css.length) {
    nodes.push(css.slice(lastIndex));
  }
  return nodes;
}

function highlightHtmlMarkup(chunk: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  HTML_MARKUP_RE.lastIndex = 0;
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = HTML_MARKUP_RE.exec(chunk)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(chunk.slice(lastIndex, match.index));
    }

    const token = match[0];
    let cls = '';
    if (match[1]) cls = 'tok-comment';
    else if (match[2]) cls = 'tok-tag';
    else if (match[3]) cls = 'tok-attr';
    else if (match[4]) cls = 'tok-string';

    if (cls) {
      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className={cls}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = HTML_MARKUP_RE.lastIndex;
  }

  if (lastIndex < chunk.length) {
    nodes.push(chunk.slice(lastIndex));
  }
  return nodes;
}

export function highlightHtml(code: string): ReactNode[] {
  if (code.length > MAX_HIGHLIGHT_CHARS) {
    return [code];
  }

  const nodes: ReactNode[] = [];
  HTML_SECTION_RE.lastIndex = 0;
  let lastIndex = 0;
  let sec = 0;
  let match: RegExpExecArray | null;

  while ((match = HTML_SECTION_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(...highlightHtmlMarkup(code.slice(lastIndex, match.index), `hm-${sec}`));
    }

    if (match[1] !== undefined) {
      // <style>...</style>
      nodes.push(...highlightHtmlMarkup(match[1], `so-${sec}`));
      nodes.push(...highlightCss(match[2] ?? '', `sc-${sec}`));
      nodes.push(...highlightHtmlMarkup(match[3] ?? '', `se-${sec}`));
    } else if (match[4] !== undefined) {
      // <script>...</script>
      nodes.push(...highlightHtmlMarkup(match[4], `jo-${sec}`));
      nodes.push(...highlightTsx(match[5] ?? '', `jc-${sec}`));
      nodes.push(...highlightHtmlMarkup(match[6] ?? '', `je-${sec}`));
    }

    sec++;
    lastIndex = HTML_SECTION_RE.lastIndex;
  }

  if (lastIndex < code.length) {
    nodes.push(...highlightHtmlMarkup(code.slice(lastIndex), `hm-end`));
  }

  return nodes;
}

export function highlightCode(code: string, lang: 'html' | 'tsx'): ReactNode[] {
  return lang === 'html' ? highlightHtml(code) : highlightTsx(code);
}
