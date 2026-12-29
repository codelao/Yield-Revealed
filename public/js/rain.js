(function(){
  var canvas = document.getElementById('rain-canvas');
  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var drops = [];
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(){
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
  }

  function makeDrops(){
    drops = [];
    var count = Math.floor((canvas.width / dpr) / 9);
    for (var i = 0; i < count; i++){
      drops.push({
        x: Math.random() * (canvas.width / dpr),
        y: Math.random() * (canvas.height / dpr),
        len: 16 + Math.random() * 30,
        speed: 2.2 + Math.random() * 3.4,
        opacity: 0.08 + Math.random() * 0.22
      });
    }
  }

  resize();
  makeDrops();
  window.addEventListener('resize', function(){ resize(); makeDrops(); });

  if (reduceMotion){
    ctx.strokeStyle = 'rgba(79,184,217,0.08)';
    ctx.lineWidth = 1;
    drops.forEach(function(d){
      ctx.beginPath();
      ctx.moveTo(d.x * dpr, d.y * dpr);
      ctx.lineTo(d.x * dpr, (d.y + d.len) * dpr);
      ctx.stroke();
    });
    return;
  }

  function frame(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var h = canvas.height / dpr;
    drops.forEach(function(d){
      ctx.strokeStyle = 'rgba(79,184,217,' + d.opacity + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(d.x * dpr, d.y * dpr);
      ctx.lineTo(d.x * dpr, (d.y + d.len) * dpr);
      ctx.stroke();
      d.y += d.speed;
      if (d.y > h){
        d.y = -d.len;
        d.x = Math.random() * (canvas.width / dpr);
      }
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
