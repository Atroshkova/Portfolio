(function(){

  var slidesEl = document.getElementById('viewer-slides');
  if(!slidesEl) return;

  // Use archivePhotos if available, otherwise fall back to works images
  var photos = [];
  if(typeof archivePhotos !== 'undefined'){
    photos = archivePhotos;
  } else if(typeof works !== 'undefined'){
    works.forEach(function(w){
      (w.images || []).forEach(function(src){ photos.push(src); });
    });
  }

  var current = 0;
  var slideEls = [];

  photos.forEach(function(src){
    var slide = document.createElement('div');
    slide.className = 'viewer-slide';
    var img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    slide.appendChild(img);
    slidesEl.appendChild(slide);
    slideEls.push(slide);
  });

  function show(index){
    if(photos.length === 0) return;
    current = (index + photos.length) % photos.length;
    slideEls.forEach(function(s, i){
      s.classList.toggle('active', i === current);
    });
    // Preload neighbours so next/prev are instant
    var neighbours = [
      (current + 1) % photos.length,
      (current - 1 + photos.length) % photos.length
    ];
    neighbours.forEach(function(ni){
      var img = slideEls[ni] && slideEls[ni].querySelector('img');
      if(img && img.loading === 'lazy') img.loading = 'eager';
    });
  }

  function next(){ show(current + 1); }
  function prev(){ show(current - 1); }

  show(0);

  var prevBtn = document.getElementById('viewer-prev');
  var nextBtn = document.getElementById('viewer-next');
  if(prevBtn){ prevBtn.addEventListener('click', prev); }
  if(nextBtn){ nextBtn.addEventListener('click', next); }

  document.addEventListener('keydown', function(e){
    if(e.key === 'ArrowLeft'){ prev(); }
    if(e.key === 'ArrowRight'){ next(); }
  });

  var touchStartX = null;
  var viewer = document.getElementById('viewer');
  viewer.addEventListener('touchstart', function(e){
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  viewer.addEventListener('touchend', function(e){
    if(touchStartX === null) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if(Math.abs(dx) < 40) return;
    if(dx > 0){ prev(); } else { next(); }
  });

})();
