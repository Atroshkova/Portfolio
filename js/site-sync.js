/**
 * site-sync.js
 * On page load: fetch latest data from Netlify Blobs → update localStorage cache.
 * If data changed, reload the page so visitors always see the latest content.
 */
(function(){
  if(!window.AdminStore) return;

  AdminStore.syncFromServer(function(changed){
    if(changed){
      // Fresh data arrived — reload to apply it
      window.location.reload();
    }
  });
})();
