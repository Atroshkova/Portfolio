(function(){

  var paneNotes = document.getElementById('pane-notes');
  var paneWorks = document.getElementById('pane-works');
  var appContent = document.getElementById('app-content');
  var notesPopup = document.getElementById('notes-popup');
  var worksPopup = document.getElementById('works-popup');

  // ---- Notes popup — three cases ----
  // Popup contains: optional img + optional caption (italic text)
  var notesPopupImg  = null;
  var notesPopupCap  = null;

  function buildNotesPopup() {
    if (!notesPopup) return;
    notesPopupImg = document.createElement('img');
    notesPopupImg.alt = '';
    notesPopup.appendChild(notesPopupImg);

    notesPopupCap = document.createElement('p');
    notesPopupCap.className = 'notes-popup-caption';
    notesPopup.appendChild(notesPopupCap);
  }
  buildNotesPopup();

  function showNotePopup(note) {
    if (!notesPopup) return;
    var hasImg  = !!note.image;
    var hasText = !!note.text;

    if (hasImg) {
      notesPopupImg.src = note.image;
      notesPopupImg.style.display = 'block';
    } else {
      notesPopupImg.style.display = 'none';
    }

    if (hasText) {
      notesPopupCap.textContent = note.text;
      notesPopupCap.style.display = 'block';
    } else {
      notesPopupCap.style.display = 'none';
    }

    notesPopup.classList.add('show');
  }

  function hideNotePopup() {
    if (notesPopup) notesPopup.classList.remove('show');
  }

  // ---- Works popup ----
  var worksImg = null;
  function showWorksPopup(src) {
    if (!worksPopup || !src) return;
    if (!worksImg) {
      worksImg = document.createElement('img');
      worksImg.alt = '';
      worksPopup.appendChild(worksImg);
    }
    worksImg.src = src;
    worksPopup.classList.add('show');
  }
  function hideWorksPopup() {
    if (worksPopup) worksPopup.classList.remove('show');
  }

  // On mobile, Notes is hidden — redirect #notes hash to #works
  var isMobilePane = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if(isMobilePane && window.location.hash === '#notes'){
    window.location.replace(window.location.pathname + '#works');
  }

  // ---- Pane switching — instant hide, fade-in only ----
  // No fade-out timeout: avoids the "wrong pane flash" on browser back/forward.
  function showPane() {
    // /notes path → Notes pane; everything else → Works pane
    var path = window.location.pathname.replace(/\/$/, '');
    var isNotes = path === '/notes' || window.location.hash === '#notes';
    var isWorks = !isNotes;
    var nextPane  = isWorks ? paneWorks : paneNotes;
    var otherPane = isWorks ? paneNotes  : paneWorks;
    hideNotePopup();
    hideWorksPopup();

    if (otherPane) otherPane.classList.remove('active');
    if (nextPane)  nextPane.classList.add('active');
    if (appContent) appContent.scrollTop = 0;
  }
  showPane();
  // Use popstate too so browser back/forward is caught before hashchange fires
  window.addEventListener('popstate', showPane);
  window.addEventListener('hashchange', showPane);

  // ---- Notes list ----
  var notesList = document.getElementById('app-notes-list');
  if (notesList && typeof notes !== 'undefined') {
    var isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    notes.forEach(function(n, idx) {
      var li = document.createElement('li');
      var codeEl = document.createElement('span');
      codeEl.className = 'notes-date';
      codeEl.textContent = 'A' + String(idx + 1).padStart(3, '0');
      li.appendChild(codeEl);

      // On mobile: show image inline below the label
      if(isTouchDevice && n.image){
        var imgEl = document.createElement('img');
        imgEl.src = n.image;
        imgEl.className = 'notes-inline-img';
        imgEl.loading = 'eager';
        imgEl.alt = 'A' + String(idx + 1).padStart(3, '0');
        li.appendChild(imgEl);
        if(n.text){
          var textEl = document.createElement('p');
          textEl.className = 'notes-inline-text';
          textEl.textContent = n.text;
          li.appendChild(textEl);
        }
      } else {
        if (n.image || n.text) {
          li.addEventListener('mouseenter', function() { showNotePopup(n); });
          li.addEventListener('mouseleave', hideNotePopup);
        }
      }
      notesList.appendChild(li);
    });
    notesList.addEventListener('mouseleave', hideNotePopup);
  }

  // ---- Selected Works list ----
  var worksList = document.getElementById('works-list');
  if (!worksList || typeof works === 'undefined') return;

  function slugFor(work) {
    if(work.slug) return work.slug;
    var parts = work.url.split('/').filter(Boolean);
    return parts[parts.length - 1];
  }

  works.forEach(function(w) {
    var li = document.createElement('li');
    var cleanTitle = w.title.replace(
      new RegExp('\\s*\\([^)]*' + w.date + '[^)]*\\)\\s*$'), ''
    );
    var heading = document.createElement('h2');
    heading.className = 'work-heading';
    var titleLink = document.createElement('a');
    if (w.link) {
      titleLink.href = w.link;
      titleLink.target = '_blank';
      titleLink.rel = 'noopener';
    } else {
      titleLink.href = '/works/' + slugFor(w) + '.html';
    }
    titleLink.textContent = cleanTitle;
    heading.appendChild(titleLink);
    li.appendChild(heading);

    var meta = document.createElement('div');
    meta.className = 'work-meta';
    var year = document.createElement('span');
    year.className = 'work-year';
    year.textContent = w.date;
    meta.appendChild(year);
    if (w.medium) {
      var medium = document.createElement('span');
      medium.className = 'work-medium';
      medium.textContent = w.medium;
      meta.appendChild(medium);
    }
    li.appendChild(meta);

    var hoverSrc = w.preview || (w.images && w.images[0]);
    if (hoverSrc) {
      li.addEventListener('mouseenter', function() { showWorksPopup(hoverSrc); });
      li.addEventListener('mouseleave', hideWorksPopup);
    }
    worksList.appendChild(li);
  });
  worksList.addEventListener('mouseleave', hideWorksPopup);

})();
