(function(){

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  // Film grain — skip entirely on mobile (saves 200KB+ of downloads)
  var grainContainer = document.getElementById('film-grain');
  if(grainContainer && !reduceMotion && !isMobile){
    var grainFrameCount = 8;
    var grainCycleDuration = 0.7;
    for(var g = 0; g < grainFrameCount; g++){
      var frame = document.createElement('div');
      frame.className = 'grain-frame';
      frame.style.backgroundImage = "url('images/grain/grain-" + (g + 1) + ".jpg')";
      frame.style.animationDuration = grainCycleDuration + 's';
      frame.style.animationDelay = (-(g * grainCycleDuration / grainFrameCount)) + 's';
      grainContainer.appendChild(frame);
    }
  }

  var heroName = document.getElementById('hero-name');
  var hero    = document.getElementById('hero');
  var pinWrap = document.getElementById('hero-pin-wrap');
  var filmBg  = document.querySelector('.film-bg');

  if(hero && pinWrap){

    if(isMobile){
      // ---- Mobile: hero is position:fixed (CSS), page scrolls freely.
      // We set pinwrap height = 3.5× viewport so there's plenty to scroll.
      // backgroundPositionY is driven by how far through the pinwrap we are.
      function setMobileHeight(){
        var vh = window.innerHeight;
        pinWrap.style.height = (vh * 3.5) + 'px';
        // hero height is 100dvh via CSS, no override needed
      }
      setMobileHeight();
      window.addEventListener('resize', setMobileHeight);

      function updateMobileFilm(){
        var scrollRange = pinWrap.offsetHeight - window.innerHeight;
        var progress = scrollRange > 0 ? window.scrollY / scrollRange : 0;
        progress = Math.max(0, Math.min(1, progress));
        if(filmBg && !reduceMotion){
          filmBg.style.backgroundPositionY = (progress * 100) + '%';
        }
      }
      updateMobileFilm();
      window.addEventListener('scroll', updateMobileFilm, { passive: true });
      window.addEventListener('resize', updateMobileFilm);

    } else {
      // ---- Desktop: sticky scroll as before ----
      function updateHeroScroll(){
        var scrollRange = pinWrap.offsetHeight - hero.offsetHeight;
        var progress = scrollRange > 0 ? window.scrollY / scrollRange : 1;
        progress = Math.max(0, Math.min(1, progress));
        if(filmBg && !reduceMotion){
          filmBg.style.backgroundPositionY = (progress * 100) + '%';
        }
      }
      updateHeroScroll();
      window.addEventListener('scroll', updateHeroScroll, { passive: true });
      window.addEventListener('resize', updateHeroScroll);
    }
  }

  // Name: always visible on touch; hover-reveal on desktop
  if(heroName){
    if(isMobile){
      heroName.classList.add('show');
    } else {
      var HIDE_AFTER_MS = 3000;
      var hideTimer = null;
      function revealName(){
        heroName.classList.add('show');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function(){
          heroName.classList.remove('show');
        }, HIDE_AFTER_MS);
      }
      window.addEventListener('mousemove', revealName, { passive: true });
      window.addEventListener('touchstart', revealName, { passive: true });
      window.addEventListener('scroll', revealName, { passive: true });
    }
  }

  // Scroll cue fades when scrolling begins
  var scrollCue = document.getElementById('scroll-cue');
  if(scrollCue){
    window.addEventListener('scroll', function(){
      scrollCue.style.opacity = window.scrollY > 40 ? '0' : '1';
    }, { passive: true });
  }

})();
