import type { ReactNode } from 'react';

const MAX_HIGHLIGHT_CHARS = 120_000;

// Linear-time master tokenizers (anchored boundaries, no polynomial backtracking, zero innerHTML)
const TSX_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(?:\\[\s\S])+|(<\/?[A-Za-z][A-Za-z0-9._-]*)|(\b(?:import|export|from|default|const|let|var|function|return|interface|type|extends|implements|if|else|for|while|switch|case|break|continue|try|catch|finally|throw|new|typeof|keyof|readonly|as|async|await|true|false|null|undefined|void)\b)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw)?\b)/g;

const CSS_TOKEN_RE =
  /(\/\*[\s\S]*?(?:\*\/|$))|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|(?:\\[\s\S])+|(@[a-zA-Z-]+)|(--[a-zA-Z0-9-]+)|((?<![a-zA-Z-])[a-zA-Z-]+(?![a-zA-Z-])(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|deg|vh|vw|fr)?\b)/g;

const HTML_TAG_INNER_RE =
  /((?<=\s)[A-Za-z_:][A-Za-z0-9_.:-]*(?![A-Za-z0-9_.:-])(?=\s*=))|("[^"]*"|'[^']*')/g;
const HTML_TAG_DELIM_RE = /["'<>]/g;

const EMBEDDED_BOTH_OPEN_RE = /<(style|script)(?=[\s/>])/gi;
const EMBEDDED_STYLE_OPEN_RE = /<(style)(?=[\s/>])/gi;
const EMBEDDED_SCRIPT_OPEN_RE = /<(script)(?=[\s/>])/gi;
const EMBEDDED_STYLE_CLOSE_RE = /<\/style\s*>/gi;
const EMBEDDED_SCRIPT_CLOSE_RE = /<\/script\s*>/gi;

interface HtmlEmbeddedSection {
  kind: 'style' | 'script';
  openStart: number;
  openEnd: number;
  closeStart: number;
  closeEnd: number;
}

interface QuoteScanState {
  noDouble: boolean;
  noSingle: boolean;
}

function isAsciiLetter(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isHtmlTagNameChar(code: number): boolean {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 58 ||
    code === 45
  );
}

function isHtmlTagAfterNameChar(code: number): boolean {
  return (
    code === 62 || // >
    code === 47 || // /
    code === 32 || // space
    code === 9 || // \t
    code === 10 || // \n
    code === 13 || // \r
    code === 12 // \f
  );
}

// Strict O(N) quote-aware scan for an HTML tag's closing '>'.
// Returns:
//   >= 0  : index of matching '>'
//   -1    : passed lastGt without finding unquoted '>' or '<'
//   <= -2 : aborted at unquoted '<' at index (-result - 2)
function scanHtmlTagEnd(
  text: string,
  startPos: number,
  lastGt: number,
  state: QuoteScanState
): number {
  let p = startPos;
  while (p <= lastGt) {
    const inlineEnd = p + 16 < lastGt ? p + 16 : lastGt;
    let pos = -1;
    while (p <= inlineEnd) {
      const c = text.charCodeAt(p);
      if (c === 62 || c === 60 || c === 34 || c === 39) {
        pos = p;
        break;
      }
      p += 1;
    }

    if (pos === -1) {
      if (p > lastGt) {
        return -1;
      }
      HTML_TAG_DELIM_RE.lastIndex = p;
      if (!HTML_TAG_DELIM_RE.test(text)) {
        return -1;
      }
      pos = HTML_TAG_DELIM_RE.lastIndex - 1;
      if (pos > lastGt) {
        return -1;
      }
    }

    const ch = text.charCodeAt(pos);
    if (ch === 62 /* > */) {
      return pos;
    }
    if (ch === 60 /* < */) {
      return -pos - 2;
    }
    if (ch === 34 /* " */) {
      if (!state.noDouble) {
        const closeQ = text.indexOf('"', pos + 1);
        if (closeQ === -1) {
          state.noDouble = true;
          p = pos + 1;
        } else {
          p = closeQ + 1;
        }
      } else {
        p = pos + 1;
      }
      continue;
    }

    // ch === 39 (')
    if (!state.noSingle) {
      const closeQ = text.indexOf("'", pos + 1);
      if (closeQ === -1) {
        state.noSingle = true;
        p = pos + 1;
      } else {
        p = closeQ + 1;
      }
    } else {
      p = pos + 1;
    }
  }

  return -1;
}

function findHtmlEmbeddedSections(code: string): HtmlEmbeddedSection[] {
  const sections: HtmlEmbeddedSection[] = [];

  EMBEDDED_STYLE_CLOSE_RE.lastIndex = 0;
  let noCloseStyle = !EMBEDDED_STYLE_CLOSE_RE.test(code);
  EMBEDDED_SCRIPT_CLOSE_RE.lastIndex = 0;
  let noCloseScript = !EMBEDDED_SCRIPT_CLOSE_RE.test(code);
  if (noCloseStyle && noCloseScript) {
    return sections;
  }

  const lastGt = code.lastIndexOf('>');
  if (lastGt === -1) {
    return sections;
  }

  const quoteState: QuoteScanState = { noDouble: false, noSingle: false };

  let openRe = noCloseStyle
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
    if (openRe.lastIndex > lastGt) {
      break;
    }

    const scanRes = scanHtmlTagEnd(code, openRe.lastIndex, lastGt, quoteState);
    if (scanRes <= -2) {
      openRe.lastIndex = -scanRes - 2;
      continue;
    }
    if (scanRes === -1) {
      break;
    }

    const gtIdx = scanRes;
    const openEnd = gtIdx + 1;
    if (gtIdx - 1 >= openRe.lastIndex && code.charCodeAt(gtIdx - 1) === 47 /* / */) {
      openRe.lastIndex = openEnd;
      continue;
    }

    const closeRe = kind === 'style' ? EMBEDDED_STYLE_CLOSE_RE : EMBEDDED_SCRIPT_CLOSE_RE;
    closeRe.lastIndex = openEnd;
    const closeMatch = closeRe.exec(code);
    if (!closeMatch) {
      if (kind === 'style') {
        noCloseStyle = true;
      } else {
        noCloseScript = true;
      }
      if (noCloseStyle && noCloseScript) {
        break;
      }
      openRe = noCloseStyle ? EMBEDDED_SCRIPT_OPEN_RE : EMBEDDED_STYLE_OPEN_RE;
      openRe.lastIndex = openEnd;
      continue;
    }

    const closeStart = closeMatch.index;
    const closeEnd = closeStart + closeMatch[0].length;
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
  const len = chunk.length;
  if (len === 0) {
    return nodes;
  }

  const lastGt = chunk.lastIndexOf('>');
  const lastComment = chunk.lastIndexOf('<!--');
  if (lastGt === -1 && lastComment === -1) {
    return [chunk];
  }

  let noCommentClose = false;
  const quoteState: QuoteScanState = { noDouble: false, noSingle: false };
  let i = 0;
  let plainStart = 0;
  let idx = 0;

  while (i < len) {
    const lt = chunk.indexOf('<', i);
    if (lt === -1) {
      break;
    }

    // 1. HTML comment: <!-- ... --> (or unclosed to end)
    if (
      lt + 3 < len &&
      chunk.charCodeAt(lt + 1) === 33 /* ! */ &&
      chunk.charCodeAt(lt + 2) === 45 /* - */ &&
      chunk.charCodeAt(lt + 3) === 45 /* - */
    ) {
      if (lt > plainStart) {
        nodes.push(chunk.slice(plainStart, lt));
      }
      const closeIdx = noCommentClose ? -1 : chunk.indexOf('-->', lt + 4);
      if (closeIdx === -1) {
        noCommentClose = true;
        nodes.push(
          <span key={`${keyPrefix}-${idx++}`} className="tok-comment">
            {chunk.slice(lt)}
          </span>
        );
        plainStart = len;
        break;
      }
      const commentEnd = closeIdx + 3;
      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className="tok-comment">
          {chunk.slice(lt, commentEnd)}
        </span>
      );
      i = commentEnd;
      plainStart = commentEnd;
      continue;
    }

    // No '>' remains after lt: jump directly to next comment (if any) or exit in O(1)
    if (lt >= lastGt) {
      if (lastComment === -1 || lt > lastComment) {
        break;
      }
      const nextComment = chunk.indexOf('<!--', lt + 1);
      if (nextComment === -1) {
        break;
      }
      i = nextComment;
      continue;
    }

    // 2. HTML opening / closing tag (or <!DOCTYPE ...>)
    let nameEnd = -1;
    if (lt + 1 < len) {
      const c1 = chunk.charCodeAt(lt + 1);
      if (c1 === 47 /* / */) {
        if (lt + 2 < len && isAsciiLetter(chunk.charCodeAt(lt + 2))) {
          nameEnd = lt + 3;
          while (nameEnd < len && isHtmlTagNameChar(chunk.charCodeAt(nameEnd))) {
            nameEnd += 1;
          }
        }
      } else if (isAsciiLetter(c1)) {
        nameEnd = lt + 2;
        while (nameEnd < len && isHtmlTagNameChar(chunk.charCodeAt(nameEnd))) {
          nameEnd += 1;
        }
      } else if (
        c1 === 33 /* ! */ &&
        lt + 9 <= len &&
        chunk.slice(lt + 2, lt + 9).toLowerCase() === 'doctype'
      ) {
        nameEnd = lt + 9;
      }
    }

    if (nameEnd !== -1 && nameEnd < len && isHtmlTagAfterNameChar(chunk.charCodeAt(nameEnd))) {
      if (nameEnd > lastGt) {
        if (lastComment === -1 || nameEnd > lastComment) {
          break;
        }
        const nextComment = chunk.indexOf('<!--', nameEnd);
        if (nextComment === -1) {
          break;
        }
        i = nextComment;
        continue;
      }

      const scanRes = scanHtmlTagEnd(chunk, nameEnd, lastGt, quoteState);
      if (scanRes <= -2) {
        // Malformed unclosed tag before next '<': jump directly to that '<' (strict O(N), zero backtracking)
        i = -scanRes - 2;
        continue;
      }
      if (scanRes === -1) {
        if (lastComment === -1 || lastGt + 1 > lastComment) {
          break;
        }
        const nextComment = chunk.indexOf('<!--', lastGt + 1);
        if (nextComment === -1) {
          break;
        }
        i = nextComment;
        continue;
      }

      const gt = scanRes;
      if (lt > plainStart) {
        nodes.push(chunk.slice(plainStart, lt));
      }

      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className="tok-tag">
          {chunk.slice(lt, nameEnd)}
        </span>
      );

      const isSelfClosing = gt - 1 >= nameEnd && chunk.charCodeAt(gt - 1) === 47 /* / */;
      const closeStart = isSelfClosing ? gt - 1 : gt;

      if (closeStart > nameEnd) {
        const inner = chunk.slice(nameEnd, closeStart);
        HTML_TAG_INNER_RE.lastIndex = 0;
        let innerLast = 0;
        let match: RegExpExecArray | null;
        while ((match = HTML_TAG_INNER_RE.exec(inner)) !== null) {
          if (match.index > innerLast) {
            nodes.push(inner.slice(innerLast, match.index));
          }
          const cls = match[1] ? 'tok-attr' : 'tok-string';
          nodes.push(
            <span key={`${keyPrefix}-${idx++}`} className={cls}>
              {match[0]}
            </span>
          );
          innerLast = HTML_TAG_INNER_RE.lastIndex;
        }
        if (innerLast < inner.length) {
          nodes.push(inner.slice(innerLast));
        }
      }

      nodes.push(
        <span key={`${keyPrefix}-${idx++}`} className="tok-tag">
          {chunk.slice(closeStart, gt + 1)}
        </span>
      );

      i = gt + 1;
      plainStart = gt + 1;
      continue;
    }

    // 3. Bare '<' in plain text (e.g., a < b) — keep coalesced in plain text
    i = lt + 1;
  }

  if (plainStart < len) {
    nodes.push(chunk.slice(plainStart));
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
