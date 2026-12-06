/* 數字跳動：每個數字要捲到畫面中段才開始，從 1 慢慢跳到目標值（首頁、故事頁共用） */
(function(){
  var els = document.querySelectorAll('.stat__n');
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  function parts(raw){ return { nums:(raw.match(/\d+/g)||[]).map(Number), seps:raw.split(/\d+/) }; }
  function paint(el, p, k){
    var out='';
    for (var i=0;i<p.nums.length;i++){ out += p.seps[i] + Math.max(1, Math.round(1+(p.nums[i]-1)*k)); }
    el.textContent = out + (p.seps[p.nums.length]||'');
  }
  els.forEach(function(el){
    var raw = (el.dataset.target || el.textContent).trim();
    el.dataset.target = raw;
    var p = parts(raw);
    if (p.nums.length) paint(el, p, 0);                    // 還沒捲到之前先顯示 1
  });

  function run(el, delay){
    var raw = el.dataset.target, p = parts(raw);
    if (!p.nums.length) return;
    var dur = 2200, t0 = null;
    setTimeout(function(){
      requestAnimationFrame(function frame(t){
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        paint(el, p, e);
        if (k < 1) requestAnimationFrame(frame); else el.textContent = raw;
      });
    }, delay);
  }
  /* 數字要進到畫面上 60% 的位置才開始跳 */
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      var el = e.target, sib = el.closest('.stats') ? Array.prototype.indexOf.call(el.closest('.stats').querySelectorAll('.stat__n'), el) : 0;
      var wide = window.innerWidth > 560;
      run(el, wide ? sib * 180 : 0);
      io.unobserve(el);
    });
  }, { threshold: 1, rootMargin: '0px 0px -40% 0px' });
  els.forEach(function(el){ io.observe(el); });
})();
