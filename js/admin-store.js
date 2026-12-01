/**
 * admin-store.js
 * Single source of truth for localStorage-backed site data.
 * Loaded by admin.html AND by the site pages (overrides default data).
 */

(function(global){

  var KEYS = {
    works:   'at_works',
    notes:   'at_notes',
    archive: 'at_archive',
    about:   'at_about'
  };

  function load(key){
    try{
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    } catch(e){ return null; }
  }

  function save(key, data){
    try{
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch(e){
      alert('Ошибка сохранения: хранилище браузера переполнено.\nПопробуй удалить несколько изображений.');
      return false;
    }
  }

  function clear(key){ localStorage.removeItem(key); }

  /**
   * Override global `works`, `notes`, `archivePhotos` with stored versions.
   * Called at the bottom of each data JS file.
   */
  function applyOverrides(){
    var w = load(KEYS.works);
    if(w && Array.isArray(w)) global.works = w;

    var n = load(KEYS.notes);
    if(n && Array.isArray(n)) global.notes = n;

    var a = load(KEYS.archive);
    if(a && Array.isArray(a)) global.archivePhotos = a;
  }

  global.AdminStore = {
    KEYS: KEYS,
    load: load,
    save: save,
    clear: clear,
    applyOverrides: applyOverrides
  };

})(window);
