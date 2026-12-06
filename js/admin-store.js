/**
 * admin-store.js
 * Saves/loads site data via Netlify Blobs (server-side storage).
 * Falls back to localStorage for offline/local use.
 */

(function(global){

  var KEYS = {
    works:       'works',
    notes:       'notes',
    archive:     'archive',
    about:       'about',
    menu_images: 'menu_images'
  };

  var API_SAVE = '/.netlify/functions/data-save';
  var API_LOAD = '/.netlify/functions/data-load';

  // --- localStorage fallback ---
  function lsLoad(key){
    try{ var v = localStorage.getItem('at_'+key); return v ? JSON.parse(v) : null; }
    catch(e){ return null; }
  }
  function lsSave(key, data){
    try{ localStorage.setItem('at_'+key, JSON.stringify(data)); return true; }
    catch(e){ return false; }
  }

  // --- Server (Netlify Blobs) ---
  function serverLoad(key, cb){
    fetch(API_LOAD + '?key=' + key)
      .then(function(r){ return r.json(); })
      .then(function(j){ cb(null, j.data); })
      .catch(function(e){ cb(e, null); });
  }

  function serverSave(data, cb){
    fetch(API_SAVE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function(r){ return r.json(); })
      .then(function(j){ cb(j.ok ? null : new Error(j.error)); })
      .catch(function(e){ cb(e); });
  }

  // --- Public API ---

  // Sync load from localStorage (for immediate use in data files)
  function load(key){
    return lsLoad(key);
  }

  // Async load from server, then update localStorage cache
  function loadAsync(key, cb){
    serverLoad(key, function(err, data){
      if(!err && data !== null){
        lsSave(key, data);
        cb(data);
      } else {
        // Fall back to localStorage
        cb(lsLoad(key));
      }
    });
  }

  // Save to both server and localStorage
  function save(key, data, cb){
    lsSave(key, data); // immediate local cache
    // Build full payload
    var payload = {};
    payload[key] = data;
    serverSave(payload, function(err){
      if(cb) cb(!err);
    });
    return true; // optimistic
  }

  // Save all keys at once
  function saveAll(data, cb){
    // Cache locally
    Object.keys(data).forEach(function(k){ lsSave(k, data[k]); });
    serverSave(data, function(err){
      if(cb) cb(!err);
    });
  }

  function clear(key){
    try{ localStorage.removeItem('at_'+key); }catch(e){}
  }

  /**
   * Override global `works`, `notes`, `archivePhotos` with stored versions.
   * Uses localStorage cache (fast, synchronous).
   */
  function applyOverrides(){
    var w = lsLoad(KEYS.works);
    if(w && Array.isArray(w)) global.works = w;

    var n = lsLoad(KEYS.notes);
    if(n && Array.isArray(n)) global.notes = n;

    var a = lsLoad(KEYS.archive);
    if(a && Array.isArray(a)) global.archivePhotos = a;
  }

  /**
   * Load fresh data from server and refresh the page data.
   * Call this once on page load (async).
   */
  function syncFromServer(cb){
    var keys = ['works', 'notes', 'archive', 'about', 'menu_images'];
    var done = 0;
    var changed = false;
    keys.forEach(function(key){
      serverLoad(key, function(err, data){
        if(!err && data !== null){
          var current = JSON.stringify(lsLoad(key));
          if(JSON.stringify(data) !== current){
            lsSave(key, data);
            changed = true;
          }
        }
        done++;
        if(done === keys.length && cb) cb(changed);
      });
    });
  }

  global.AdminStore = {
    KEYS:          KEYS,
    load:          load,
    loadAsync:     loadAsync,
    save:          save,
    saveAll:       saveAll,
    clear:         clear,
    applyOverrides: applyOverrides,
    syncFromServer: syncFromServer
  };

})(window);
