(function(){

  // One menu for every page: About, Selected Works, Notes, Archive, CV.
  var nav = document.getElementById('menu-links');
  if(!nav) return;

  var pathname = window.location.pathname.replace(/\/$/, '').toLowerCase();
  var page = pathname.split('/').pop() || '';

  // CV: use admin-uploaded version if available, otherwise default file
  var CV_URL = 'CV_Anastasia_Troshkova.pdf';
  if(window.AdminStore){
    var _ab = AdminStore.load(AdminStore.KEYS.about);
    if(_ab && _ab.cv) CV_URL = _ab.cv;
  }

  function menuLink(label, href, key){
    var a = document.createElement('a');
    a.className = 'menu-link';
    a.href = href;
    a.textContent = label;
    a.setAttribute('data-key', key);
    return a;
  }

  var isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  nav.appendChild(menuLink('About', '/about', 'about'));
  nav.appendChild(menuLink('Selected Works', '/works', 'works'));
  if(!isMobile){
    nav.appendChild(menuLink('Notes', '/notes', 'notes'));
  }
  nav.appendChild(menuLink('Archive', '/archive', 'archive'));

  var cv = menuLink('CV', CV_URL, 'cv');
  cv.target = '_blank';
  cv.rel = 'noopener';
  nav.appendChild(cv);

  // highlight where you are (the empty main page highlights nothing)
  function updateActive(){
    var key = '';
    if(page === 'about' || page === 'about.html'){ key = 'about'; }
    else if(page === 'archive' || page === 'archive.html'){ key = 'archive'; }
    else if(page === 'works' && pathname.indexOf('/works/') !== -1){ key = 'works'; }
    else if(page === 'notes' || (page === 'works.html' && window.location.hash === '#notes')){ key = 'notes'; }
    else if(page === 'works' || page === 'works.html' || page === 'selected-works'){ key = 'works'; }

    Array.prototype.forEach.call(nav.querySelectorAll('.menu-link'), function(a){
      a.classList.toggle('active', a.getAttribute('data-key') === key);
    });
  }

  updateActive();
  window.addEventListener('hashchange', updateActive);

})();
