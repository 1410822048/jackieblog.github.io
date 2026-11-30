// Build-time replacements for what the ParticleX theme did in the browser with
// highlight.js + highlightjs-line-numbers, and Hexo's external_link filter.
import hljs from 'highlight.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const walk = (node, fn) => node.children?.forEach((child, i) => { fn(child, i, node); walk(child, fn); });

const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));

/** Split highlighted HTML into lines, closing and reopening spans that cross a line break. */
export function splitLines(html) {
  const lines = [];
  const open = [];
  let cur = '';
  for (const tok of html.split(/(<span[^>]*>|<\/span>|\n)/)) {
    if (!tok) continue;
    if (tok === '\n') {
      lines.push(cur + '</span>'.repeat(open.length));
      cur = open.join('');
      continue;
    }
    if (tok.startsWith('<span')) open.push(tok);
    else if (tok === '</span>') open.pop();
    cur += tok;
  }
  lines.push(cur + '</span>'.repeat(open.length));
  return lines;
}

export function codeBlock(code, lang) {
  lang ||= 'plaintext';
  let html;
  try {
    html = hljs.highlight(code, { language: lang }).value;
  } catch {
    html = esc(code); // unknown language: plain text, like the theme
  }
  const lines = splitLines(html);
  if (lines.length > 1 && lines.at(-1).trim() === '') lines.pop();
  const rows = lines
    .map((l, i) => `<tr><td class="hljs-ln-line hljs-ln-numbers" data-line-number="${i + 1}"><div class="hljs-ln-n" data-line-number="${i + 1}"></div></td><td class="hljs-ln-line hljs-ln-code" data-line-number="${i + 1}">${l || ' '}</td></tr>`)
    .join('');
  return `<pre class="${esc(lang)}"><div class="code-content hljs"><table class="hljs-ln"><tbody>${rows}</tbody></table></div><div class="language">${esc(lang)}</div><div class="copycode"><i class="fa-solid fa-copy fa-fw"></i><i class="fa-solid fa-check fa-fw"></i></div></pre>`;
}

export function rehypeParticlex() {
  return (tree) => {
    walk(tree, (node, i, parent) => {
      if (node.type !== 'element') return;
      if (node.tagName === 'pre' && node.children[0]?.tagName === 'code') {
        const code = node.children[0];
        const lang = (code.properties.className ?? []).find((c) => c.startsWith('language-'))?.slice(9);
        parent.children[i] = { type: 'raw', value: codeBlock(text(code).replace(/\n$/, ''), lang) };
      } else if (node.tagName === 'a' && /^https?:\/\//.test(node.properties.href ?? '')) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener'];
      }
    });
  };
}
