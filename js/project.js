(function(){

  function slugFor(w){
    // Prefer explicit clean slug, fall back to last part of cargo URL
    if(w.slug) return w.slug;
    var parts = w.url.split('/').filter(Boolean);
    return parts[parts.length - 1];
  }

  // Read slug: sessionStorage (set by static /works/slug.html) → path → query param
  var id = null;
  try { id = sessionStorage.getItem('work_slug'); sessionStorage.removeItem('work_slug'); } catch(e){}
  if(!id){
    var pathParts = window.location.pathname.split('/').filter(Boolean);
    if(pathParts[0] === 'works' && pathParts[1]) id = pathParts[1];
  }
  if(!id) id = new URLSearchParams(window.location.search).get('work');

  var work = works.filter(function(w){ return slugFor(w) === id; })[0];

  var titleEl = document.getElementById('project-title');
  var yearEl = document.getElementById('project-year');
  var mediumEl = document.getElementById('project-medium');
  var textEl = document.getElementById('project-text');
  var gallery = document.getElementById('project-gallery');

  if(!work){
    titleEl.textContent = 'Project not found';
    return;
  }

  // "6 days (2024)" + date "2024" -> "6 days"
  var cleanTitle = work.title.replace(
    new RegExp('\\s*\\([^)]*' + work.date + '[^)]*\\)\\s*$'),
    ''
  );

  document.title = cleanTitle + ' \u2014 Anastasia Troshkova';
  titleEl.textContent = cleanTitle;

  // Open Graph meta tags for project pages (for link previews in messengers)
  function setMeta(prop, content, isName){
    if(!content) return;
    var el = document.createElement('meta');
    el.setAttribute(isName ? 'name' : 'property', prop);
    el.setAttribute('content', content);
    document.head.appendChild(el);
  }
  var ogImg = work.preview || (work.images && work.images[0]) || '';
  var ogDesc = (work.text || '').split('\n\n')[0].replace(/<[^>]+>/g,'').substring(0, 200);
  var ogUrl  = 'https://anastasiatroshkova.com/works/' + (work.slug || id);
  setMeta('og:title',       cleanTitle + ' \u2014 Anastasia Troshkova');
  setMeta('og:description', ogDesc);
  setMeta('og:image',       ogImg);
  setMeta('og:url',         ogUrl);
  setMeta('og:type',        'article');
  setMeta('description',    ogDesc, true);
  setMeta('twitter:card',   'summary_large_image', true);
  setMeta('twitter:image',  ogImg, true);
  yearEl.textContent = work.date;
  if(work.medium){ mediumEl.textContent = work.medium; }

  // the description may have several paragraphs, separated by a blank line.
  // innerHTML is used so that trusted HTML in the text field (e.g. links) renders.
  (work.text || '').split(/\n\s*\n/).forEach(function(chunk){
    if(!chunk.trim()) return;
    var p = document.createElement('p');
    p.innerHTML = chunk.trim();
    textEl.appendChild(p);
  });

  // ---- lightbox: click a photo to see it large ----
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src){
    lightboxImg.src = src;
    lightbox.classList.add('show');
  }
  function closeLightbox(){
    lightbox.classList.remove('show');
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e){
    if(e.target === lightbox){ closeLightbox(); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ closeLightbox(); }
  });

  // ---- the column: photos first if videos_last is set, otherwise video first ----
  function addVideo(src){
    var item = document.createElement('div');
    item.className = 'gallery-item gallery-video';
    var video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.preload = 'metadata';
    video.setAttribute('playsinline', '');
    if(work.preview){ video.poster = work.preview; }
    item.appendChild(video);
    gallery.appendChild(item);
  }

  if(!work.videos_last){
    (work.videos || []).forEach(addVideo);
  }

  (work.images || []).forEach(function(src){
    var item = document.createElement('button');
    item.className = 'gallery-item';
    item.type = 'button';

    var img = document.createElement('img');
    img.src = src;
    img.alt = cleanTitle;
    img.loading = 'lazy';

    item.appendChild(img);
    item.addEventListener('click', function(){ openLightbox(src); });
    gallery.appendChild(item);
  });

  if(work.videos_last){
    (work.videos || []).forEach(addVideo);
  }

  // ---- Publication slider (for works with pub_pages) ----
  if(work.pub_pages && work.pub_pages.length){
    var slider = document.createElement('div');
    slider.className = 'pub-slider';

    var track = document.createElement('div');
    track.className = 'pub-track';

    var current = 0;
    var slides = [];

    work.pub_pages.forEach(function(src, i){
      var slide = document.createElement('div');
      slide.className = 'pub-slide' + (i === 0 ? ' active' : '');

      var img = document.createElement('img');
      img.src = src;
      img.alt = cleanTitle + ' — page ' + (i + 1);
      img.loading = i < 3 ? 'eager' : 'lazy';

      slide.appendChild(img);
      track.appendChild(slide);
      slides.push(slide);
    });

    function preloadNeighbours(idx){
      [-1, 1, 2].forEach(function(offset){
        var ni = (idx + offset + slides.length) % slides.length;
        var s = slides[ni];
        if(s.classList.contains('active')) return;
        var img = s.querySelector('img');
        if(img && img.loading === 'lazy') img.loading = 'eager';
        if(!s.classList.contains('preloaded')) s.classList.add('preloaded');
      });
    }

    function goTo(n){
      slides[current].classList.remove('active');
      slides[current].classList.remove('preloaded');
      current = (n + slides.length) % slides.length;
      slides[current].classList.remove('preloaded');
      slides[current].classList.add('active');
      counterEl.textContent = (current + 1) + ' / ' + slides.length;
      preloadNeighbours(current);
    }

    // preload neighbours on init
    preloadNeighbours(0);

    var prevBtn = document.createElement('button');
    prevBtn.className = 'pub-btn pub-prev';
    prevBtn.setAttribute('aria-label', 'Previous page');
    prevBtn.addEventListener('click', function(){ goTo(current - 1); });

    var nextBtn = document.createElement('button');
    nextBtn.className = 'pub-btn pub-next';
    nextBtn.setAttribute('aria-label', 'Next page');
    nextBtn.addEventListener('click', function(){ goTo(current + 1); });

    var counterEl = document.createElement('div');
    counterEl.className = 'pub-counter';
    counterEl.textContent = '1 / ' + slides.length;

    // swipe support
    var touchX = null;
    track.addEventListener('touchstart', function(e){ touchX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function(e){
      if(touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if(Math.abs(dx) > 40){ goTo(current + (dx > 0 ? -1 : 1)); }
    });

    // keyboard
    document.addEventListener('keydown', function(e){
      if(e.key === 'ArrowLeft'){ goTo(current - 1); }
      if(e.key === 'ArrowRight'){ goTo(current + 1); }
    });

    slider.appendChild(track);
    slider.appendChild(prevBtn);
    slider.appendChild(nextBtn);
    slider.appendChild(counterEl);

    var sliderWrap = document.createElement('div');
    sliderWrap.className = 'gallery-item pub-slider-wrap';
    sliderWrap.appendChild(slider);
    gallery.appendChild(sliderWrap);
  }

})();
