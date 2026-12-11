// HTML -> JSX converter (parse5). Exports toJsx(node, indent) and helpers.
const p5 = require('parse5');
const SRC = 'https://wpocean.com/html/tf/habibi/';
const ROUTES = require('./routes.json');
const used = {};
const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', autofocus: 'autoFocus', crossorigin: 'crossOrigin',
  'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink', 'xml:space': 'xmlSpace', viewbox: 'viewBox', srcset: 'srcSet',
  frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', novalidate: 'noValidate', spellcheck: 'spellCheck',
  enterkeyhint: 'enterKeyHint', playsinline: 'playsInline', minlength: 'minLength', datetime: 'dateTime', accesskey: 'accessKey', inputmode: 'inputMode', contenteditable: 'contentEditable' };
const BOOL = new Set(['disabled','checked','selected','readonly','required','multiple','hidden','autofocus','novalidate','allowfullscreen','controls','muted','autoplay','loop','playsinline','open','default','async','defer']);
const NUMERIC = new Set(['tabindex','rows','cols','maxlength','minlength','size','span','colspan','rowspan']);
const camel = s => s.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
const attr = (n, k) => (n.attrs || []).find(a => a.name === k)?.value;
function url(v) {
  if (/^(\.\/)?assets\//.test(v)) return '/' + v.replace(/^\.\//, '');
  const page = v.split(/[?#]/)[0];
  if (ROUTES[page]) return ROUTES[page] + v.slice(page.length);
  if (/^(https?:|#|mailto:|tel:|\/)/.test(v)) return v;
  // pages that are not cloned keep pointing at the source site
  if (/\.html(\?|#|$)/.test(v)) return new URL(v, SRC).href;
  return v;
}
function styleObj(s) {
  const parts = s.split(';').map(x => x.trim()).filter(Boolean).map(d => {
    const i = d.indexOf(':'); let k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim();
    k = k.startsWith('--') ? JSON.stringify(k) : camel(k);
    return `${k}: ${JSON.stringify(v.replace(/url\((['"]?)(?:\.\/)?assets\//g, 'url($1/assets/'))}`;
  });
  return `{{ ${parts.join(', ')} }}`;
}
function attrs(n) {
  const out = [];
  for (const a0 of n.attrs || []) {
    const name = (a0.prefix ? a0.prefix + ':' : '') + a0.name, value = a0.value;
    let k = RENAME[name] || name;
    let v = value;
    if (name === 'style') { out.push(`style=${styleObj(v)}`); continue; }
    if (name === 'href' || name === 'src' || name === 'action') v = url(v);
    if (n.tagName === 'input' && name === 'checked') { out.push('defaultChecked'); continue; }
    if (n.tagName === 'input' && name === 'value' && !['radio','checkbox','button','submit'].includes(attr(n,'type'))) { out.push(`defaultValue=${jstr(v)}`); continue; }
    if (n.tagName === 'option' && name === 'selected') continue;
        if (/^on/.test(name)) { out.push(`data-${name.toLowerCase()}=${jstr(v)}`); continue; }
    if (!/^(data-|aria-)/.test(name) && /[-:]/.test(name) && !RENAME[name]) k = camel(name);
    if (NUMERIC.has(name) && /^-?\d+$/.test(v)) { out.push(`${k}={${v}}`); continue; }
    if (/^aria-value(now|min|max)$/.test(name) && /^-?\d+(\.\d+)?$/.test(v)) { out.push(`${k}={${v}}`); continue; }
    if (BOOL.has(name) && (v === '' || v === name)) { out.push(k); continue; }
    out.push(`${k}=${jstr(v)}`);
  }
  return out;
}
const WS = /[ \t\n\r\f]+/g;
const esc = t => t.replace(/[{}<>]/g, c => `{${JSON.stringify(c)}}`).replace(/\u00a0/g, '&nbsp;');
function toJsx(n, ind = 0) {
  const pad = '  '.repeat(ind);
  if (n.nodeName === '#comment') return '';
  if (n.nodeName === '#text') {
    const t = n.value.replace(WS, ' ');
    if (!t.replace(WS, '')) return t ? ' ' : '';
    return esc(t);
  }
  if (n.tagName === 'script') {
    const s = (n.childNodes[0]?.value || '').trim();
    const m = s.match(/^document\.write\((.*)\);?$/);
    return m ? `{${m[1]}}` : '';
  }
  if (n.tagName === 'template' || n.tagName === 'noscript') return '';
  if (attr(n, 'data-cfemail')) return esc(cfDecode(attr(n, 'data-cfemail')));
  const tag = n.tagName;
  const a = attrs(n);
  const open = `<${tag}${a.length ? ' ' + a.join(' ') : ''}`;
  if (VOID.has(tag)) return `${open} />`;
  const kids = (tag === 'template' ? n.content.childNodes : n.childNodes) || [];
  // select default
  let extra = '';
  if (tag === 'select') {
    const opts = [];
    (function w(k) { if (k.tagName === 'option') opts.push(k); (k.childNodes || []).forEach(w); })(n);
    const sel = opts.filter(k => attr(k, 'selected') !== undefined).map(k => attr(k, 'value') ?? text(k));
    if (attr(n, 'multiple') !== undefined) { if (sel.length) extra = ` defaultValue={${JSON.stringify(sel)}}`; }
    else if (sel.length) extra = ` defaultValue=${jstr(sel[sel.length - 1])}`;
  }
  if (tag === 'textarea') {
    const t = kids.map(k => k.value || '').join('').replace(/^\n/, '');
    return `${open}${t ? ` defaultValue=${jstr(t)}` : ''} />`;
  }
  const parts = kids.map(k => toJsx(k, ind + 1));
  const blockKids = kids.some(k => k.tagName);
  if (!parts.join('').trim()) return `${open}${extra} />`;
  if (!blockKids) {
    // Inside an inline element, edge spaces render (`back,<span> Felecia</span>`): keep them.
    const raw = kids.map((k) => (k.nodeName === '#text' ? k.value : 'x')).join('');
    const keep = INLINE.has(tag);
    const lead = keep && /^[ \t\n\r\f]/.test(raw) ? '{" "}' : '';
    const trail = keep && /[ \t\n\r\f]$/.test(raw) ? '{" "}' : '';
    return `${open}${extra}>${lead}${parts.join('').replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, '')}${trail}</${tag}>`;
  }
  // keep inline whitespace meaningful: join children on new lines but preserve explicit spaces between inline text
  let body = '';
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i], s = parts[i];
    if (k.nodeName === '#text') {
      const t = k.value;
      if (!t.replace(WS, '')) { // whitespace only -> significant between inline siblings
        const prev = kids[i - 1], next = kids[i + 1];
        // as in the source HTML: it renders wherever the siblings are laid out inline (inline-block classes,
        // ::before content...), and collapses away elsewhere. Parents that may not hold text are skipped.
        if (prev && next && prev.tagName && next.tagName && !NO_TEXT.has(tag)) body += `\n${pad}  {" "}`;
        continue;
      }
      // edge spaces of text render after ::before content (`.blockquote-footer`) and between inline siblings
      const lead = /^[ \t\n\r\f]/.test(t) ? '{" "}' : '';
      const trail = /[ \t\n\r\f]$/.test(t) ? '{" "}' : '';
      body += `\n${pad}  ${lead}${esc(t.replace(WS, ' ').replace(/^ | $/g, ''))}${trail}`;
    } else if (s) body += `\n${pad}  ${s}`;
  }
  return `${open}${extra}>${body}\n${pad}</${tag}>`;
}
// JSX attribute strings have no escapes: values needing them go in an expression
const jstr = (v) => (/["\\\n\r\t\u2028\u2029]/.test(v) ? `{${JSON.stringify(v)}}` : JSON.stringify(v));
// React rejects text nodes in these (hydration errors), and in SVG containers whitespace is meaningless
const NO_TEXT = new Set(['html','head','table','thead','tbody','tfoot','tr','colgroup','select','optgroup','datalist','svg','g','defs','clipPath','mask','linearGradient','radialGradient','pattern','symbol','filter']);
const INLINE = new Set(['a','span','i','b','strong','em','small','img','button','label','input','code','sup','sub','u','mark','abbr','kbd','svg']);
// Cloudflare email obfuscation on the demo: first byte is the XOR key for the rest.
function cfDecode(hex) {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return decodeURIComponent(escape(out));
}
function text(n) { return (n.childNodes || []).map(k => k.nodeName === '#text' ? k.value : text(k)).join('').trim(); }
function parse(html) { return p5.parse(html); }
function parseFragment(html) { return p5.parseFragment(html); }
function find(n, f) { if (f(n)) return n; for (const c of n.childNodes || []) { const r = find(c, f); if (r) return r; } if (n.content) return find(n.content, f); }
module.exports = { used, toJsx, parse, parseFragment, find, attr };
