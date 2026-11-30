import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { build as esbuild } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist/spa');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('✗ dist/spa/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');

// Determine canonical site origin based on deployment environment
const siteOrigin = (
  process.env.SITE_ORIGIN ||
  (process.env.VERCEL ? 'https://career-map-mocha.vercel.app' : 'https://timelineofficial.github.io/Career-Map')
).replace(/\/$/, '');

const basePathPrefix = process.env.VITE_BASE_PATH
  ? process.env.VITE_BASE_PATH.replace(/\/$/, '')
  : '';

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const isVercel = Boolean(process.env.VERCEL);

function toPublicUrl(routePath) {
  if (routePath === '/' || routePath === '') return `${siteOrigin}/`;
  const clean = routePath.startsWith('/') ? routePath : `/${routePath}`;
  // GitHub Pages serves directory/index.html with HTTP 200 at trailing slash (and 301-redirects without it)
  return isVercel ? `${siteOrigin}${clean}` : `${siteOrigin}${clean.replace(/\/+$/, '')}/`;
}

function renderHtmlPage({ routePath, title, description, bodyHtml, jsonLd }) {
  const canonicalUrl = toPublicUrl(routePath);

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escHtml(title)}</title>`);

  // Replace meta title & description
  html = html.replace(
    /<meta\s+name="title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="title" content="${escHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="description" content="${escHtml(description)}" />`
  );

  // Replace canonical & OG/Twitter URLs & titles
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${escHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta property="og:description" content="${escHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:url" content="${escHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${escHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="twitter:description" content="${escHtml(description)}" />`
  );

  if (jsonLd) {
    html = html.replace(
      /<\/head>/i,
      `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`
    );
  }

  // Inject prerendered semantic HTML inside <div id="root">...</div>
  if (bodyHtml) {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>\s*<script/i,
      `<div id="root">${bodyHtml}</div>\n\n    <script`
    );
  }

  return html;
}

function writeRouteHtml(routePath, html) {
  if (routePath === '/' || routePath === '') {
    fs.writeFileSync(templatePath, html, 'utf8');
    return;
  }
  const rel = routePath.replace(/^\/+/, '');
  const dir = path.join(distDir, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

async function run() {
  // 1. Always create 404.html fallback for GitHub Pages SPA routing
  const fallbackPath = path.join(distDir, '404.html');
  fs.copyFileSync(templatePath, fallbackPath);
  console.log('✓ Created dist/spa/404.html for GitHub Pages fallback');

  // 2. Bundle TS datasets cleanly using esbuild (included with Vite) so postbuild stays dependency-free
  const tmpBundle = path.join(rootDir, 'node_modules', '.careermap-prerender.mjs');
  let institutes = [];
  let blogs = [];
  try {
    await esbuild({
      stdin: {
        contents: `
          export { initialInstitutes } from "./client/lib/institutes-dataset.ts";
          export { INITIAL_BLOGS } from "./client/lib/blogs-dataset.ts";
        `,
        resolveDir: rootDir,
        loader: 'ts',
      },
      bundle: true,
      format: 'esm',
      platform: 'node',
      define: { 'import.meta.env': '{}' },
      outfile: tmpBundle,
      logLevel: 'silent',
    });
    const mod = await import(pathToFileURL(tmpBundle).href);
    institutes = mod.initialInstitutes || [];
    blogs = mod.INITIAL_BLOGS || [];
  } finally {
    if (fs.existsSync(tmpBundle)) fs.unlinkSync(tmpBundle);
  }

  const urlsForSitemap = new Set([
    toPublicUrl('/'),
    toPublicUrl('/institutes'),
    toPublicUrl('/compare'),
    toPublicUrl('/blogs'),
    toPublicUrl('/career-map'),
    toPublicUrl('/jobs'),
    toPublicUrl('/jobs/by-goal'),
    toPublicUrl('/jobs/by-interest'),
    toPublicUrl('/tools'),
  ]);

  // 3. Prerender core section pages
  const corePages = [
    {
      path: '/institutes',
      title: 'Best Colleges & Schools in India | Verified Placements & Directory — CareerMap',
      desc: 'Search and filter verified colleges, universities, and CBSE/ICSE/State schools across Varanasi, Delhi NCR, Lucknow, Mumbai, Pune, Bangalore, Hyderabad, and Chennai.',
      h1: 'Schools & Colleges Directory in India (Verified Placements & Audits)',
    },
    {
      path: '/compare',
      title: 'Compare Colleges & Schools Side by Side (Fees vs Packages) — CareerMap',
      desc: 'Compare two or more Indian colleges side by side on verified placement packages, tuition fees, campus audit ratings, pros, and cons.',
      h1: 'Side-by-Side College & School Comparison Engine',
    },
    {
      path: '/blogs',
      title: 'College Guides, Honest Campus Reviews & Career Blogs — CareerMap',
      desc: 'Read 19+ practical guides on best colleges by city, low-fee B.Tech & MBBS options, IIT vs NIT comparisons, and placement verification tips.',
      h1: 'Student Community Guides, College Reviews & Career Blogs',
    },
    {
      path: '/career-map',
      title: 'Interactive Career Map & Skill Roadmap After Class 10th & 12th — CareerMap',
      desc: 'Explore interactive career paths from Class 8th, 10th, and 12th to top engineering, medical, commerce, law, and government professions.',
      h1: 'Interactive Career Map & Educational Pathway Explorer',
    },
    {
      path: '/jobs',
      title: 'Career Guides After Class 10th, 12th & Graduation — CareerMap',
      desc: 'Step-by-step career guidance by career goal or academic interest for Indian students.',
      h1: 'Career Guidance & Path Finder for Indian Students',
    },
    {
      path: '/jobs/by-goal',
      title: 'Choose Career by Goal — Personalized Roadmap Generator | CareerMap',
      desc: 'Select your dream profession and current education stage to get a customized entrance exam, course, and skill roadmap.',
      h1: 'Choose Your Career by Goal — Personalized Roadmap',
    },
    {
      path: '/jobs/by-interest',
      title: 'Choose Career by Subject & Interest | CareerMap',
      desc: 'Discover careers aligned with your favorite school subjects, marks, and personal strengths.',
      h1: 'Discover Careers by Academic Interest & Strengths',
    },
    {
      path: '/tools',
      title: '10 Free Student Calculators & Planners (Cutoff, EMI, Study Abroad) | CareerMap',
      desc: 'Rank cutoff predictor, education loan EMI calculator, stream switch checker, study abroad matrix, exam calendar, city hostel budget estimator, and campus notes vault.',
      h1: 'CareerMap 10 Interactive Student Tools & Calculators',
    },
  ];

  for (const p of corePages) {
    const html = renderHtmlPage({
      routePath: p.path,
      title: p.title,
      description: p.desc,
      bodyHtml: `<main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><h1>${escHtml(p.h1)}</h1><p>${escHtml(p.desc)}</p><nav><a href="${basePathPrefix}/institutes">Directory</a> | <a href="${basePathPrefix}/blogs">Blogs</a> | <a href="${basePathPrefix}/compare">Compare</a></nav></main>`,
    });
    writeRouteHtml(p.path, html);
  }

  // 4. Prerender City Pages (/colleges/<citySlug>)
  const cityGroups = new Map();
  for (const inst of institutes) {
    const city = inst.location?.city;
    if (!city) continue;
    const slug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!cityGroups.has(slug)) cityGroups.set(slug, { city, state: inst.location.state, list: [] });
    cityGroups.get(slug).list.push(inst);
  }

  for (const [citySlug, info] of cityGroups.entries()) {
    const routePath = `/colleges/${citySlug}`;
    urlsForSitemap.add(toPublicUrl(routePath));

    const listItemsHtml = info.list
      .map(
        (inst) =>
          `<li><a href="${basePathPrefix}/institute/${escHtml(inst.id)}">${escHtml(inst.name)}</a> — ${escHtml(inst.type)} | Annual Tuition: ₹${Number(inst.feeStructure?.tuitionPerYear || 0).toLocaleString('en-IN')} | Official Website: ${escHtml(inst.website)}</li>`
      )
      .join('');

    const title = `Best Colleges & Schools in ${info.city} (${info.state}) — Fees, Placements & Reviews | CareerMap`;
    const desc = `Compare top ${info.list.length}+ colleges and schools in ${info.city}: ${info.list
      .slice(0, 4)
      .map((i) => i.shortName)
      .join(', ')}. Verified tuition fees, placement averages, and campus audits.`;

    const html = renderHtmlPage({
      routePath,
      title,
      description: desc,
      bodyHtml: `<main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><h1>Best Colleges &amp; Schools in ${escHtml(info.city)}, ${escHtml(info.state)}</h1><p>${escHtml(desc)}</p><ul>${listItemsHtml}</ul><p><a href="${basePathPrefix}/institutes">View All Cities</a> | <a href="${basePathPrefix}/blogs">Read City Admission Guides</a></p></main>`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Best Colleges & Schools in ${info.city}`,
        numberOfItems: info.list.length,
        itemListElement: info.list.map((inst, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: inst.name,
          url: `${siteOrigin}/institute/${inst.id}`,
        })),
      },
    });
    writeRouteHtml(routePath, html);
  }

  // 5. Prerender Individual Institute Pages (/institute/<id>)
  for (const inst of institutes) {
    const routePath = `/institute/${inst.id}`;
    urlsForSitemap.add(toPublicUrl(routePath));
    const citySlug = (inst.location?.city || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const title = `${inst.name} — Fees, Placements, Cutoff & Audit | CareerMap`;
    const desc =
      inst.type === 'school'
        ? `${inst.name} in ${inst.location?.city}: CBSE/ICSE school established ${inst.establishedYear}, annual fee ₹${Number(inst.feeStructure?.tuitionPerYear || 0).toLocaleString('en-IN')}, overall rating ${inst.ratings?.overall}/10.`
        : `${inst.name} (${inst.location?.city}): Annual tuition ₹${Number(inst.feeStructure?.tuitionPerYear || 0).toLocaleString('en-IN')}, Avg package ₹${inst.placement?.averagePackageLPA} LPA, Highest ₹${inst.placement?.highestPackageLPA} LPA. Verified profile & reviews.`;

    const html = renderHtmlPage({
      routePath,
      title,
      description: desc,
      bodyHtml: `<main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><h1>${escHtml(inst.name)}</h1><p>${escHtml(desc)}</p><p>Address: ${escHtml(inst.location?.address || '')} | Website: <a href="${escHtml(inst.website)}">${escHtml(inst.website)}</a></p><p><a href="${basePathPrefix}/colleges/${escHtml(citySlug)}">More institutions in ${escHtml(inst.location?.city || '')}</a></p></main>`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': inst.type === 'school' ? 'School' : 'CollegeOrUniversity',
        name: inst.name,
        url: inst.website,
        address: {
          '@type': 'PostalAddress',
          streetAddress: inst.location?.address,
          addressLocality: inst.location?.city,
          addressRegion: inst.location?.state,
          addressCountry: 'IN',
        },
      },
    });
    writeRouteHtml(routePath, html);
  }

  // 6. Prerender Individual Blog Article Pages (/blogs/<slug>)
  for (const post of blogs) {
    const routePath = `/blogs/${post.slug}`;
    urlsForSitemap.add(toPublicUrl(routePath));
    const title = `${post.title} | CareerMap`;
    const desc = post.summary;
    const paragraphsHtml = String(post.content || '')
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => `<p>${escHtml(l)}</p>`)
      .join('');

    const html = renderHtmlPage({
      routePath,
      title,
      description: desc,
      bodyHtml: `<article style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><h1>${escHtml(post.title)}</h1><p><em>${escHtml(post.summary)}</em></p>${paragraphsHtml}<p><a href="${basePathPrefix}/institutes">Browse All Colleges &amp; Schools</a> | <a href="${basePathPrefix}/blogs">All Articles</a></p></article>`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        author: { '@type': 'Person', name: post.authorName },
        url: `${siteOrigin}${routePath}`,
      },
    });
    writeRouteHtml(routePath, html);
  }

  // 7. Generate sitemap.xml & robots.txt
  const today = new Date().toISOString().split('T')[0];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from(urlsForSitemap)
    .map((u) => {
      const priority = u === `${siteOrigin}/` ? '1.0' : u.includes('/colleges/') ? '0.9' : u.includes('/blogs/') ? '0.85' : '0.8';
      return `  <url>\n    <loc>${escHtml(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n')}\n</urlset>\n`;

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  // Keep public/sitemap.xml updated with GitHub Pages URLs if running locally/for GH Pages
  if (siteOrigin.includes('github.io')) {
    fs.writeFileSync(path.join(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf8');
  }

  const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteOrigin}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `✓ Prerendered ${cityGroups.size} city pages, ${institutes.length} institute pages, and ${blogs.length} blog pages + sitemap (${urlsForSitemap.size} URLs) for ${siteOrigin}`
  );
}

run().catch((err) => {
  console.error('✗ Postbuild error:', err);
  process.exit(1);
});
