(function(){

  // only on devices with a real mouse — touch devices keep native behavior
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var dot = document.createElement('div');
  dot.id = 'cursor-dot';
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-dot-cursor');

  var x = window.innerWidth / 2, y = window.innerHeight / 2;

  document.addEventListener('mousemove', function(e){
    x = e.clientX;
    y = e.clientY;
    dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    dot.classList.add('show');
  });

  document.addEventListener('mouseleave', function(){
    dot.classList.remove('show');
  });

  // slightly larger over anything clickable, for a bit of affordance
  document.addEventListener('mouseover', function(e){
    if(e.target.closest('a, button, [role="button"]')){
      dot.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', function(e){
    if(e.target.closest('a, button, [role="button"]')){
      dot.classList.remove('cursor-hover');
    }
  });

})();
