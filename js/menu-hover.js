// Menu hover images — main.html only.
// Maps each menu key to an image source; when the cursor enters that link
// the image fades in centred on screen, and fades out on leave.

(function(){

  var container = document.getElementById('menu-hover-img');
  if(!container) return;
  var img = container.querySelector('img');
  if(!img) return;

  // One representative image per section. Works images come from works-data.js
  // (the first work with an image for each section). You can swap any of these
  // for a fixed URL if you prefer a specific photo per menu item.
  function firstImage(){
    if(typeof works === 'undefined') return null;
    for(var i = 0; i < works.length; i++){
      var w = works[i];
      var src = w.preview || (w.images && w.images[0]);
      if(src) return src;
    }
    return null;
  }

  // Default images per section
  var sectionImages = {
    about:   'https://freight.cargo.site/w/1200/i/70cba17eade1213ce134a9edfd13b7c35e6a288103f011b91148ea252b8b4b71/Stranger-Self-portrait.jpg',
    works:   'https://freight.cargo.site/w/1200/i/93f23001e12cf8752f1ae37a4c453b13a5025fe35578f41bbec4d2e5d24b21a6/INSTALLATION-VIEW.jpg',
    notes:   'images/notes/note-5.jpg',
    archive: 'images/archive/MagnoliaFilmLab367809.jpg',
    cv:      null
  };

  // Override with admin-saved images if available
  if(window.AdminStore){
    var _mi = AdminStore.load('menu_images');
    if(_mi){
      Object.keys(_mi).forEach(function(k){ if(_mi[k]) sectionImages[k] = _mi[k]; });
    }
  }

  var nav = document.getElementById('menu-links');
  if(!nav) return;

  // wait for menu.js to build the links, then attach listeners
  function attach(){
    var links = nav.querySelectorAll('.menu-link');
    Array.prototype.forEach.call(links, function(link){
      var key = link.getAttribute('data-key');
      var src = sectionImages[key];
      if(!src) return;

      link.addEventListener('mouseenter', function(){
        img.src = src;
        container.classList.add('show');
      });
      link.addEventListener('mouseleave', function(){
        container.classList.remove('show');
      });
    });
  }

  // menu.js runs synchronously before this script, so the links are
  // already in the DOM by the time we get here
  attach();

})();
