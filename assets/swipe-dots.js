/* 手機版橫向滑動＋點點（首頁：學員回饋、穩定上岸系列文章） */
(function(){
  var MQ = window.matchMedia('(max-width:600px)');
  document.querySelectorAll('[data-swipe]').forEach(function(track){
    var dots = document.createElement('div');
    dots.className = 'swipe-dots';
    dots.setAttribute('aria-label', '目前位置');
    var anchor = track.closest('.feedback__carousel') || track;
    anchor.parentNode.insertBefore(dots, anchor.nextSibling);

    function items(){
      return Array.prototype.filter.call(track.children, function(c){
        return !c.classList.contains('is-clone') && c.offsetParent !== null;
      });
    }
    function build(){
      var list = items();
      dots.innerHTML = '';
      list.forEach(function(card, i){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swipe-dot' + (i === 0 ? ' on' : '');
        b.setAttribute('aria-label', '第 ' + (i + 1) + ' 則，共 ' + list.length + ' 則');
        b.addEventListener('click', function(){
          track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
        });
        dots.appendChild(b);
      });
      update();
    }
    function update(){
      var list = items(), mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = Infinity;
      list.forEach(function(c, i){
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bd){ bd = d; best = i; }
      });
      Array.prototype.forEach.call(dots.children, function(d, i){ d.classList.toggle('on', i === best); });
    }
    var raf;
    track.addEventListener('scroll', function(){ cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive:true });
    new MutationObserver(build).observe(track, { childList:true });   // 文章從後台載入後重算點點
    (MQ.addEventListener ? MQ.addEventListener('change', build) : MQ.addListener(build));
    build();
  });
})();
