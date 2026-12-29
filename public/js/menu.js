var menuBtn = document.getElementById('menu-btn');
var sidePanel = document.getElementById('side-panel');
var panelOverlay = document.getElementById('panel-overlay');
var navItems = document.querySelectorAll('.nav-item');
var views = document.querySelectorAll('.view');

function setPanel(open){
  sidePanel.classList.toggle('open', open);
  panelOverlay.classList.toggle('visible', open);
  menuBtn.classList.toggle('active', open);
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function switchView(name){
  Array.prototype.forEach.call(views, function(v){
    v.classList.toggle('active', v.id === 'view-' + name);
  });
  Array.prototype.forEach.call(navItems, function(n){
    var on = n.getAttribute('data-view') === name;
    n.classList.toggle('active', on);
    if (on){ n.setAttribute('aria-current', 'page'); }
    else { n.removeAttribute('aria-current'); }
  });
  window.scrollTo(0, 0);
}

menuBtn.addEventListener('click', function(){
  setPanel(!sidePanel.classList.contains('open'));
});

panelOverlay.addEventListener('click', function(){ setPanel(false); });

document.addEventListener('keydown', function(e){
  if (e.key === 'Escape') setPanel(false);
});

Array.prototype.forEach.call(navItems, function(item){
  item.addEventListener('click', function(){
    switchView(item.getAttribute('data-view'));
    setPanel(false);
  });
});
