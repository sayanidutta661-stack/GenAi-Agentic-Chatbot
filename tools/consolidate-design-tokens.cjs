const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const jsonPath = path.join(ROOT, 'reference/public/_manifest/design-evidence-m0-2-20261121.json');
const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log('Total route-viewport entries in design evidence:', raw.routes.length);

const colors = new Map();
const bgColors = new Map();
const fontFamilies = new Map();
const fontSizes = { desktop: new Map(), tablet: new Map(), mobile: new Map() };
const headerHeights = { desktop: [], tablet: [], mobile: [] };
const containerMaxWidths = new Set();
const buttonStyles = [];
const cardStyles = [];
const overflows = [];

raw.routes.forEach(r => {
  const vp = r.viewport;
  const ev = r.evidence;
  if (!ev) return;

  if (ev.document && ev.document.horizontalOverflow) {
    overflows.push({ route: r.route, vp, docWidth: ev.document.width, vpWidth: ev.viewport.width });
  }

  if (ev.header && ev.header.rect) {
    headerHeights[vp].push({ route: r.route, height: ev.header.rect.height, bg: ev.header.backgroundColor });
  }

  if (ev.body) {
    bgColors.set(ev.body.backgroundColor, (bgColors.get(ev.body.backgroundColor) || 0) + 1);
    colors.set(ev.body.color, (colors.get(ev.body.color) || 0) + 1);
    fontFamilies.set(ev.body.fontFamily, (fontFamilies.get(ev.body.fontFamily) || 0) + 1);
  }

  if (ev.h1) {
    const size = ev.h1.fontSize;
    fontSizes[vp].set(size, (fontSizes[vp].get(size) || 0) + 1);
  }

  if (ev.containers) {
    ev.containers.forEach(c => {
      if (c.maxWidth && c.maxWidth !== 'none') {
        containerMaxWidths.add(c.maxWidth);
      }
    });
  }

  if (ev.buttons) {
    ev.buttons.forEach(b => {
      buttonStyles.push({
        route: r.route,
        vp,
        text: b.text,
        bg: b.backgroundColor,
        color: b.color,
        border: b.border,
        radius: b.borderRadius,
        padding: b.padding,
        fontSize: b.fontSize,
        fontWeight: b.fontWeight
      });
    });
  }

  if (ev.cards) {
    ev.cards.forEach(c => {
      cardStyles.push({
        route: r.route,
        vp,
        bg: c.backgroundColor,
        border: c.border,
        radius: c.borderRadius,
        shadow: c.boxShadow
      });
    });
  }
});

console.log('\n--- BACKGROUND COLORS ---');
console.log(Array.from(bgColors.entries()));

console.log('\n--- TEXT COLORS ---');
console.log(Array.from(colors.entries()));

console.log('\n--- FONT FAMILIES ---');
console.log(Array.from(fontFamilies.entries()));

console.log('\n--- H1 FONT SIZES BY VIEWPORT ---');
console.log('Desktop:', Array.from(fontSizes.desktop.entries()));
console.log('Tablet:', Array.from(fontSizes.tablet.entries()));
console.log('Mobile:', Array.from(fontSizes.mobile.entries()));

console.log('\n--- CONTAINER MAX WIDTHS ---');
console.log(Array.from(containerMaxWidths));

console.log('\n--- HEADER HEIGHTS (DESKTOP) ---');
console.log(headerHeights.desktop.slice(0, 10));

console.log('\n--- HORIZONTAL OVERFLOWS ---');
console.log(overflows);

console.log('\n--- UNIQUE BUTTON BACKGROUNDS ---');
const btnBgs = new Set(buttonStyles.map(b => b.bg));
console.log(Array.from(btnBgs));

console.log('\n--- UNIQUE CARD BACKGROUNDS ---');
const cardBgs = new Set(cardStyles.map(c => c.bg));
console.log(Array.from(cardBgs));
