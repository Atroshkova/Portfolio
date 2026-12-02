// Netlify Edge Function — serves /works/:slug
// Reads works-data.js to find the work, returns a full HTML page.
// This way new works added via admin automatically get a working URL.

const fs = require('fs');
const path = require('path');
const SITE_ID = '114377b0-3878-4580-8349-5022c4758d5d';

exports.handler = async function(event) {
  // Extract slug from path: /works/circle → circle
  const slug = (event.path || '').replace(/^\/works\//, '').replace(/\.html$/, '').trim();

  if(!slug) {
    return { statusCode: 302, headers: { Location: '/works' } };
  }

  const TOKEN   = process.env.NETLIFY_TOKEN;

  // Try to load works from Netlify Blobs first (admin-saved data)
  let works = [];
  try {
    if(TOKEN) {
      const blobUrl = `https://api.netlify.com/api/v1/blobs/${SITE_ID}/site-data/works`;
      const blobRes = await fetch(blobUrl, { headers: { Authorization: `Bearer ${TOKEN}` } });
      if(blobRes.ok) works = await blobRes.json();
    }
  } catch(e) {}

  // Fall back to works-data.js if blobs empty
  if(!works.length) {
    try {
      const dataPath = path.join(__dirname, '../../js/works-data.js');
      const src = fs.readFileSync(dataPath, 'utf8');
      const vm = require('vm');
      const ctx = { window: {}, AdminStore: { load: ()=>null, applyOverrides: ()=>{} } };
      vm.createContext(ctx);
      vm.runInContext(src, ctx);
      works = ctx.works || [];
    } catch(e) {
      console.error('Failed to load works-data.js:', e.message);
    }
  }

  // Find work by slug
  const work = works.find(w => w.slug === slug || slug === (w.url||'').split('/').pop());

  if(!work) {
    return { statusCode: 404, body: 'Work not found' };
  }

  const DOMAIN = 'https://anastasiatroshkova.com';
  const cleanTitle = (work.title || '').replace(/\s*\([^)]*\d{4}[^)]*\)\s*$/, '').trim();

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<base href="/">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${cleanTitle} — Anastasia Troshkova</title>
<link rel="stylesheet" href="css/style.css">
<link rel="icon" type="image/png" href="favicon.png">
<script src="js/nav-type.js"></script>
</head>
<body>
<div id="app">
  <aside id="app-menu"><nav class="menu-links" id="menu-links"></nav></aside>
  <main id="app-content">
    <div class="app-pane active">
      <aside class="project-info" id="project-info">
        <h1 class="project-title" id="project-title"></h1>
        <div class="project-meta">
          <span class="project-year" id="project-year"></span><span class="project-medium" id="project-medium"></span>
        </div>
        <div class="project-text" id="project-text"></div>
      </aside>
      <div class="project-gallery" id="project-gallery"></div>
    </div>
  </main>
</div>
<div id="lightbox">
  <button id="lightbox-close" aria-label="Close">&times;</button>
  <img id="lightbox-img" src="" alt="">
</div>
<script>window.__WORK_SLUG = '${slug}';</script>
<script src="js/admin-store.js"></script>
<script src="js/works-data.js"></script>
<script src="js/menu.js"></script>
<script src="js/project.js"></script>
<script src="js/cursor.js"></script>
</body>
</html>`;

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: html
  };
};
