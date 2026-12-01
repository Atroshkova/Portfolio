// Mark navigation type on <html> so CSS can suppress view-transition
// animations on back/forward (they already feel instant via browser cache).
(function(){
  if(!navigation) return; // Navigation API not supported
  navigation.addEventListener('navigate', function(e){
    var type = e.navigationType; // 'push', 'replace', 'reload', 'traverse'
    document.documentElement.dataset.navType =
      (type === 'traverse') ? 'back-forward' : 'push';
  });
})();
