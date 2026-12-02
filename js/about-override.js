/**
 * about-override.js
 * If admin has saved About data, re-render the About page from localStorage.
 * Runs synchronously (no defer) so it fires before the page is painted.
 */
(function(){
  if(!window.AdminStore) return;

  var data = AdminStore.load(AdminStore.KEYS.about);
  if(!data) return; // no override — use static HTML

  // ---- Bio ----
  var bioCol = document.querySelector('.about-col-bio');
  if(bioCol && data.bio){
    // Remove existing about-text paragraphs (keep the h1)
    var existing = bioCol.querySelectorAll('.about-text');
    existing.forEach(function(el){ el.remove(); });

    data.bio.forEach(function(para, i){
      var p = document.createElement('p');
      p.className = 'about-text';
      // Last paragraph = P.S. → wrap in <em>
      var isPS = para.indexOf('P.S.') === 0;
      if(isPS){
        var em = document.createElement('em');
        // Replace \n with <br>
        em.innerHTML = para.replace(/\n/g, '<br>');
        p.appendChild(em);
      } else {
        p.textContent = para;
      }
      bioCol.appendChild(p);
    });
  }

  // ---- Exhibitions ----
  if(data.exhibitions){
    var exList = document.querySelector('.about-col-exhibitions .fact-list');
    if(exList){
      exList.innerHTML = '';
      data.exhibitions.forEach(function(item){
        var li = document.createElement('li');
        li.innerHTML =
          '<span class="fact-date">' + esc(item.date) + '</span>' +
          '<span class="fact-text">' + esc(item.text) + '</span>';
        exList.appendChild(li);
      });
    }
  }

  // ---- Education ----
  if(data.education){
    var eduLists = document.querySelectorAll('.about-col-exhibitions .fact-list');
    var eduList = eduLists[1]; // second fact-list = education
    if(eduList){
      eduList.innerHTML = '';
      data.education.forEach(function(item){
        var li = document.createElement('li');
        li.innerHTML =
          '<span class="fact-date">' + esc(item.date) + '</span>' +
          '<span class="fact-text">' + esc(item.text) + '</span>';
        eduList.appendChild(li);
      });
    }
  }

  // ---- Contact ----
  var contactCol = document.querySelector('.about-col-contact');
  if(contactCol){
    // Email
    if(data.email){
      var emailP = contactCol.querySelector('.about-text');
      if(emailP){
        var emailA = emailP.querySelector('a');
        if(emailA){ emailA.href = 'mailto:' + data.email; emailA.textContent = data.email; }
      }
    }
    // Social links — rebuild dynamically
    if(data.socials && data.socials.length){
      var linkPs = contactCol.querySelectorAll('.about-text');
      var socialP = linkPs[1];
      if(socialP){
        socialP.innerHTML = '';
        data.socials.forEach(function(s, i){
          var a = document.createElement('a');
          a.className = 'text-link';
          a.href = s.url; a.textContent = s.label;
          a.target = '_blank'; a.rel = 'noopener';
          socialP.appendChild(a);
          if(i < data.socials.length - 1) socialP.appendChild(document.createElement('br'));
        });
        // CV link
        var cvHref = data.cv ? data.cv : 'CV_Anastasia_Troshkova.pdf';
        var br = document.createElement('br');
        var cvA = document.createElement('a');
        cvA.className = 'text-link'; cvA.href = cvHref;
        cvA.textContent = 'CV'; cvA.target = '_blank'; cvA.rel = 'noopener';
        socialP.appendChild(br); socialP.appendChild(cvA);
      }
    }
  }

  // ---- CV in menu ----
  if(data.cv){
    // Override CV link in menu after it renders
    document.addEventListener('DOMContentLoaded', function(){
      var cvLink = document.querySelector('.menu-link[data-key="cv"]');
      if(cvLink) cvLink.href = data.cv;
    });
    // Also try immediately
    var cvLink = document.querySelector('.menu-link[data-key="cv"]');
    if(cvLink) cvLink.href = data.cv;
  }

  function esc(str){
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
})();
