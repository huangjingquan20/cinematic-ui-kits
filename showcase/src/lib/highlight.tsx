import type { ReactNode } from 'react';

const MAX_HIGHLIGHT_CHARS = 120_000;

// Linear-time master tokenizers (anchored boundaries, no polynomial backtracking, zero innerHTML)
const TSX_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(?:\\[\s\S])+|(<\/?[A-Za-z][A-Za-z0-9._-]*)|(\b(?:import|export|from|default|const|let|var|function|return|interface|type|extends|implements|if|else|for|while|switch|case|break|continue|try|catch|finally|throw|new|typeof|keyof|readonly|as|async|await|true|false|null|undefined|void)\b)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw)?\b)/g;

const CSS_TOKEN_RE =
  /(\/\*[\s\S]*?(?:\*\/|$))|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|(?:\\[\s\S])+|(@[a-zA-Z-]+)|(--[a-zA-Z0-9-]+)|((?<![a-zA-Z-])[a-zA-Z-]+(?![a-zA-Z-])(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw|fr)?\b)/g;

const HTML_MARKUP_RE =
  /(<!--[\s\S]*?(?:-->|$))|(<\/?[A-Za-z][A-Za-z0-9:-]*|\/>|>)|((?<=\s)[A-Za-z_:][A-Za-z0-9_.:-]*(?![A-Za-z0-9_.:-])(?=\s*=))|("[^"]*"|'[^']*')/g;

const EMBEDDED_BOTH_OPEN_RE = /<(style|script)(?=[\s/>])/gi;
const EMBEDDED_STYLE_OPEN_RE = /<(style)(?=[\s/>])/gi;
const EMBEDDED_SCRIPT_OPEN_RE = /<(script)(?=[\s/>])/gi;

interface HtmlEmbeddedSection {
  kind: 'style' | 'script';
  openStart: number;
  openEnd: number;
  closeStart: number;
  closeEnd: number;
}

function findHtmlEmbeddedSections(code: string): HtmlEmbeddedSection[] {
  const sections: HtmlEmbeddedSection[] = [];
  const lower = code.toLowerCase();

  let noCloseStyle = lower.indexOf('</style>') === -1;
  let noCloseScript = lower.indexOf('</script>') === -1;
  if (noCloseStyle && noCloseScript) {
    return sections;
  }

  const openRe = noCloseStyle
    ? EMBEDDED_SCRIPT_OPEN_RE
    : noCloseScript
      ? EMBEDDED_STYLE_OPEN_RE
      : EMBEDDED_BOTH_OPEN_RE;
  openRe.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = openRe.exec(code)) !== null) {
    const kind = match[1].toLowerCase() === 'style' ? 'style' : 'script';
    if ((kind === 'style' && noCloseStyle) || (kind === 'script' && noCloseScript)) {
      continue;
    }

    const openStart = match.index;
    const gtIdx = code.indexOf('>', openRe.lastIndex);
    if (gtIdx === -1) {
      break;
    }

    const openEnd = gtIdx + 1;
    if (code[gtIdx - 1] === '/') {
      openRe.lastIndex = openEnd;
      continue;
    }

    const closeTag = kind === 'style' ? '</style>' : '</script>';
    const closeStart = lower.indexOf(closeTag, openEnd);
    if (closeStart === -1) {
      if (kind === 'style') {
        noCloseStyle = true;
      } else {
        noCloseScript = true;
      }
      if (noCloseStyle && noCloseScript) {
        break;
      }
      openRe.lastIndex = openEnd;
      continue;
    }

    const closeEnd = closeStart + closeTag.length;
    sections.push({ kind, openStart, openEnd, closeStart, closeEnd });
    openRe.lastIndex = closeEnd;
  }

  return sections;
}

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

function appendNodes(target: ReactNode[], source: ReactNode[]): void {
  for (let i = 0; i < source.length; i++) {
    target.push(source[i]);
  }
}

export function highlightHtml(code: string): ReactNode[] {
  if (code.length > MAX_HIGHLIGHT_CHARS) {
    return [code];
  }

  const nodes: ReactNode[] = [];
  const sections = findHtmlEmbeddedSections(code);
  let lastIndex = 0;

  for (let sec = 0; sec < sections.length; sec++) {
    const section = sections[sec];
    if (section.openStart > lastIndex) {
      appendNodes(nodes, highlightHtmlMarkup(code.slice(lastIndex, section.openStart), `hm-${sec}`));
    }

    const openTag = code.slice(section.openStart, section.openEnd);
    const body = code.slice(section.openEnd, section.closeStart);
    const closeTag = code.slice(section.closeStart, section.closeEnd);

    if (section.kind === 'style') {
      appendNodes(nodes, highlightHtmlMarkup(openTag, `so-${sec}`));
      appendNodes(nodes, highlightCss(body, `sc-${sec}`));
      appendNodes(nodes, highlightHtmlMarkup(closeTag, `se-${sec}`));
    } else {
      appendNodes(nodes, highlightHtmlMarkup(openTag, `jo-${sec}`));
      appendNodes(nodes, highlightTsx(body, `jc-${sec}`));
      appendNodes(nodes, highlightHtmlMarkup(closeTag, `je-${sec}`));
    }

    lastIndex = section.closeEnd;
  }

  if (lastIndex < code.length) {
    appendNodes(nodes, highlightHtmlMarkup(code.slice(lastIndex), `hm-end`));
  }

  return nodes;
}

export function highlightCode(code: string, lang: 'html' | 'tsx'): ReactNode[] {
  return lang === 'html' ? highlightHtml(code) : highlightTsx(code);
}
