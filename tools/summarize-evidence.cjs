#!/usr/bin/env node
/**
 * Read-only summarizer for the M0.1 desktop capture set.
 * Reads meta.json, styles.json, assets.json, structure.json and state.json
 * and prints a compact JSON evidence digest. It does not modify captures.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'reference', 'public');

const ROUTES = [
  { id: 'PUB-006', dir: 'intern-with-uptoskills' },
  { id: 'PUB-001', dir: '_root' },
  { id: 'PUB-026', dir: 'ai-interview' },
  { id: 'PUB-027', dir: 'ai-assessment' },
  { id: 'PUB-028', dir: 'ai-resume-builder' },
  { id: 'PUB-004', dir: 'homejobs' },
  { id: 'PUB-005', dir: 'jobflow' },
  { id: 'PUB-S01', dir: 'login' },
  { id: 'PUB-S02', dir: 'register' },
  { id: 'PUB-002', dir: 'forcorporate' },
  { id: 'PUB-003', dir: 'forcollege' },
  { id: 'PUB-011', dir: 'leagues' },
  { id: 'PUB-019', dir: 'arena' },
  { id: 'PUB-022', dir: 'events' },
  { id: 'PUB-024', dir: 'hackathons' },
  { id: 'PUB-018', dir: 'subscription' },
  { id: 'PUB-034', dir: 'help' },
  { id: 'PUB-039', dir: 'blog' },
  { id: 'PUB-038', dir: 'support' },
  { id: 'PUB-007', dir: 'job-fairs' },
  { id: 'PUB-008', dir: 'partner-with-us' },
  { id: 'PUB-009', dir: 'refer-and-earn' },
  { id: 'PUB-010', dir: 'campus-ambassador' },
  { id: 'PUB-012', dir: 'leagues/all' },
  { id: 'PUB-013', dir: 'leagues/hall-of-fame' },
  { id: 'PUB-014', dir: 'leagues/how-it-works' },
  { id: 'PUB-015', dir: 'leagues/claim' },
  { id: 'PUB-016', dir: 'leagues/pro-rewards' },
  { id: 'PUB-017', dir: 'leagues/community' },
  { id: 'PUB-020', dir: 'arena/topics' },
  { id: 'PUB-021', dir: 'arena/leetcode-alternative' },
  { id: 'PUB-023', dir: 'events/community' },
  { id: 'PUB-025', dir: 'startupthon' },
  { id: 'PUB-029', dir: 'thrill' },
  { id: 'PUB-030', dir: 'campus-collaboration' },
  { id: 'PUB-031', dir: 'hire-better' },
  { id: 'PUB-032', dir: 'college-services' },
  { id: 'PUB-033', dir: 'awards' },
  { id: 'PUB-035', dir: 'help/search' },
  { id: 'PUB-036', dir: 'help/guides' },
  { id: 'PUB-037', dir: 'help/faqs' },
  { id: 'PUB-040', dir: 'blog-shorts' },
  { id: 'PUB-041', dir: 'rss' },
  { id: 'PUB-042', dir: 'privacy-policy' },
  { id: 'PUB-043', dir: 'terms' },
  { id: 'PUB-044', dir: 'shipping-policy' },
  { id: 'PUB-045', dir: 'cancellation-refunds' },
  { id: 'PUB-D01', dir: '_dynamic/jobdetail/job-id' }
];

function readJson(p, fallback = null) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}
function cols(v) {
  if (!v) return v;
  const m = String(v).match(/rgba?\(([^)]+)\)/);
  if (!m) return String(v);
  const parts = m[1].split(',').map(s => parseFloat(s.trim()));
  const [r, g, b] = parts;
  return '#' + [r, g, b].map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
}
function pickStyles(styles, selector, index = 0) {
  const v = styles && styles.keyElements && styles.keyElements[selector];
  return Array.isArray(v) && v[index] ? v[index] : null;
}
function compactStyle(el, props) {
  if (!el) return null;
  const out = {};
  for (const p of props) if (el[p] != null && el[p] !== '') out[p] = p.toLowerCase().includes('color') ? cols(el[p]) : el[p];
  return out;
}

const digest = [];
for (const route of ROUTES) {
  const dir = path.join(OUT, route.dir, '1440x900');
  const meta = readJson(path.join(dir, 'meta.json'));
  const styles = readJson(path.join(dir, 'styles.json'), {});
  const assets = readJson(path.join(dir, 'assets.json'), {});
  const structure = readJson(path.join(dir, 'structure.json'), {});
  const stateNames = [];
  const statesDir = path.join(dir, 'states');
  if (fs.existsSync(statesDir)) {
    for (const name of fs.readdirSync(statesDir)) {
      const st = readJson(path.join(statesDir, name, 'state.json'));
      if (st) stateNames.push({
        name,
        action_error: st.action_error || null,
        observed_change: st.observed_change,
        final_url: st.final_url,
        body_text_length: st.body_text_length,
        dialogs: st.data && st.data.dialogs ? st.data.dialogs.length : 0,
        open_details: st.data && st.data.openDetails ? st.data.openDetails.length : 0
      });
    }
  }

  const h1Els = (styles.keyElements && styles.keyElements.h1) || [];
  const h2Els = (styles.keyElements && styles.keyElements.h2) || [];
  const body = pickStyles(styles, 'body');
  const header = styles.keyElements && styles.keyElements.__header;
  const cta = styles.keyElements && styles.keyElements.__firstCta;
  const card = styles.keyElements && styles.keyElements.__firstCard;
  const footer = pickStyles(styles, 'footer');
  const navLink = styles.keyElements && styles.keyElements.__topLink;

  const imgs = (assets.images || []).filter(i => i.src);
  const logoImgs = imgs.filter(i => /logo|brand/i.test([i.alt, i.src, i.className].join(' ')));
  const bgImgs = (assets.backgroundImages || []).slice(0, 6);
  const fontFiles = [];
  if (Array.isArray(assets.fonts)) for (const f of assets.fonts) fontFiles.push({ family: f.family, weight: f.weight, style: f.style, status: f.status });

  digest.push({
    id: route.id,
    route: meta ? meta.route : null,
    title: meta ? meta.title : null,
    meta_description: meta ? meta.meta_description : null,
    canonical: meta ? meta.canonical : null,
    body_text_length: meta ? meta.body_text_length : null,
    body_height: meta ? meta.body_height : null,
    headings_count: meta ? meta.headings_count : null,
    counts: meta ? meta.counts : null,
    screenshots: meta ? meta.screenshots : null,
    states: stateNames,
    typography: {
      body: compactStyle(body, ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor']),
      h1: compactStyle(h1Els[0], ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color']),
      h2: compactStyle(h2Els[0], ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color']),
      nav_link: compactStyle(navLink, ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'color', 'backgroundColor']),
      footer: compactStyle(footer, ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'color', 'backgroundColor'])
    },
    components: {
      header: compactStyle(header, ['tag', 'className', 'rect', 'backgroundColor', 'borderTopWidth', 'borderTopColor', 'boxShadow', 'position', 'height', 'paddingTop', 'paddingBottom', 'fontFamily']),
      first_cta: compactStyle(cta, ['tag', 'text', 'backgroundColor', 'color', 'borderTopWidth', 'borderTopColor', 'borderRadius', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'height', 'fontFamily', 'fontSize', 'fontWeight', 'boxShadow']),
      first_card: compactStyle(card, ['tag', 'className', 'rect', 'backgroundColor', 'borderTopWidth', 'borderTopColor', 'borderRadius', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'boxShadow']),
      containers: {
        max_w_7xl: (styles.keyElements && styles.keyElements['[class*="max-w-7xl"]'] || []).slice(0, 3).map(e => ({ rect: e['rect'], maxWidth: e.maxWidth, paddingLeft: e.paddingLeft, paddingRight: e.paddingRight })),
        max_w_6xl: (styles.keyElements && styles.keyElements['[class*="max-w-6xl"]'] || []).slice(0, 3).map(e => ({ rect: e['rect'], maxWidth: e.maxWidth, paddingLeft: e.paddingLeft, paddingRight: e.paddingRight }))
      }
    },
    palettes: {
      colors: (styles.palette || []).slice(0, 16).map(p => ({ value: cols(p.value), raw: p.value, count: p.count })),
      font_sizes: (styles.fontSizes || []).slice(0, 12),
      font_weights: (styles.fontWeights || []).slice(0, 8),
      font_families: (styles.fontFamilies || []).slice(0, 8),
      radii: (styles.radii || []).slice(0, 10),
      shadows: (styles.shadows || []).slice(0, 8),
      background_images: (styles.backgroundImages || []).slice(0, 8),
      css_variables: Object.fromEntries(Object.entries(styles.cssVariables || {}).slice(0, 60))
    },
    assets: {
      images: imgs.length,
      images_with_alt: imgs.filter(i => i.alt).length,
      logos: logoImgs.slice(0, 8).map(i => ({ src: i.src, alt: i.alt, naturalWidth: i.naturalWidth, naturalHeight: i.naturalHeight, rect: i.rect })),
      svgs: assets.svgCount || null,
      icon_links: assets.iconLinks || [],
      og_image: assets.ogImage || null,
      background_images: bgImgs,
      fonts: fontFiles.slice(0, 12),
      videos: assets.videos || [],
      iframes: assets.embeddedIframes || []
    },
    headings_sample: (structure.headings || []).slice(0, 14).map(h => ({ tag: h.tag, text: h.text, fontSize: h.fontSize, fontWeight: h.fontWeight, color: cols(h.color) })),
    forms: (structure.forms || []).map(f => ({ action: f.action, method: f.method, fields: f.fields.map(x => ({ tag: x.tag, type: x.type, name: x.name, placeholder: x.placeholder, ariaLabel: x.ariaLabel })) }))
  });
}

console.log(JSON.stringify({ generated_at: new Date().toISOString(), routes: digest }, null, 2));
