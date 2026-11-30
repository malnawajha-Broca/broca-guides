// يبني أدلة منصة بروكا بُعد: كل صفحة ملف HTML مستقل (الأنماط والشعار مضمّنة) في المجلد الأعلى.
// التشغيل: node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = dirname(fileURLToPath(import.meta.url));
const out = join(src, '..');
const css = readFileSync(join(src, 'style.css'), 'utf8');
const logo = 'data:image/png;base64,' + readFileSync(join(src, 'logo-white.png')).toString('base64');
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;700&display=swap">';

const pages = [
  { file: 'index', nav: 'الفهرس', title: 'أدلة منصة بروكا بُعد' },
  { file: 'platform', nav: 'المنصة كاملة', title: 'دليل منصة بروكا بُعد الشامل' },
  { file: 'president', nav: 'الرئيس', title: 'دليل الرئيس في منصة بروكا بُعد' },
  { file: 'coordinator', nav: 'المنسق الإداري', title: 'دليل المنسق الإداري في منصة بروكا بُعد' },
  { file: 'engineers', nav: 'المهندسون', title: 'دليل المهندسين في منصة بروكا بُعد' },
  { file: 'client', nav: 'العميل', title: 'دليل العميل في بوابة بروكا بُعد' },
  { file: 'team', nav: 'باقي المستخدمين', title: 'دليل مدير المشروع والمشتريات والمالية' },
];

const pad = (n) => String(n).padStart(2, '0');

function render(page) {
  let body = readFileSync(join(src, 'pages', page.file + '.html'), 'utf8');
  // ترقيم العناوين وبناء الفهرس من عناوين الأقسام
  const toc = [];
  body = body.replace(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g, (_, id, text) => {
    toc.push({ id, text });
    return `<h2 id="${id}"><span class="n">${pad(toc.length)}</span><span>${text}</span></h2>`;
  });
  const tocHtml = toc.length
    ? `<nav class="toc wrap" aria-label="محتويات الدليل"><h2>محتويات الدليل</h2><ol>${toc
        .map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`)
        .join('')}</ol></nav>`
    : '';
  body = body.replace('<!--TOC-->', tocHtml).replaceAll('{{LOGO}}', logo);
  const nav = `<nav class="topnav" aria-label="الأدلة"><div class="wrap">${pages
    .map((p) => `<a href="${p.file}.html"${p.file === page.file ? ' aria-current="page"' : ''}>${p.nav}</a>`)
    .join('')}</div></nav>`;
  const footer = `<footer><div class="wrap"><span>منصة بروكا بُعد · أدلة الاستخدام · الإصدار الأول (R1)</span><span>الرسوم توضيحية مبسّطة، وقد يختلف شكل الشاشة الفعلي قليلاً</span></div></footer>`;
  return `<div class="guide" lang="ar" dir="rtl">${nav}${body}${footer}</div>`;
}

mkdirSync(join(out, 'artifact'), { recursive: true });
for (const page of pages) {
  const inner = render(page);
  const full = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${page.title}</title>
${FONT}
<style>
${css}
</style>
</head>
<body>
${inner}
</body>
</html>
`;
  writeFileSync(join(out, page.file + '.html'), full);
  if (page.file === 'index') {
    // نسخة النشر: الصفحة الرئيسية بلا هيكل المستند (يضيفه الناشر)
    writeFileSync(
      join(out, 'artifact', 'index.html'),
      `<title>${page.title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${FONT}\n<style>\n${css}\n</style>\n${inner}\n<script>document.documentElement.lang='ar';document.documentElement.dir='rtl';</script>\n`,
    );
  }
  console.log('built', page.file, (full.length / 1024).toFixed(0) + 'KB');
}
