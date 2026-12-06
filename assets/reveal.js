/* =========================================================
   捲動進場動效（全站共用）
   - 每個區塊（除了第一屏 Hero）的內容，都要捲到畫面上才淡入
   - 卡片、清單等並排項目會依序錯開出現
   - 無限循環的動畫（按鈕呼吸、漂浮、火焰…）也等進入畫面才開始
   - 使用者若開啟「減少動態效果」，全部直接顯示
   ========================================================= */
(function(){
  var doc = document.documentElement;
  doc.classList.add('js');
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  var css = document.createElement('style');
  css.textContent =
    '.sr{opacity:0;translate:0 34px;transition:opacity .8s ease,translate .9s cubic-bezier(.2,.8,.2,1);}' +
    '.sr.sr-in{opacity:1;translate:0 0;}' +
    '.sr-paused,.sr-paused::before,.sr-paused::after{animation-play-state:paused !important;}';
  document.head.appendChild(css);

  var SKIP = 'script,style,template,noscript,br,.reveal,[data-no-reveal]';

  function alreadyAnimated(el){
    return el.closest('.reveal,.sr') !== null;
  }
  function positioned(el){
    var p = getComputedStyle(el).position;
    return p === 'absolute' || p === 'fixed' || p === 'sticky';
  }
  function isGroup(el){
    var cs = getComputedStyle(el);
    if (!/grid|flex/.test(cs.display)) return false;
    var kids = Array.prototype.filter.call(el.children, function(c){ return !c.matches(SKIP); });
    return kids.length >= 2 && kids.length <= 24;
  }
  function tag(el, delay){
    if (el.matches(SKIP) || alreadyAnimated(el) || positioned(el)) return;
    if (el.offsetWidth === 0 && el.offsetHeight === 0) return;
    el.classList.add('sr');
    if (delay) el.style.transitionDelay = delay + 's';
  }

  /* 1. 自動標記：每個 section 裡的內容（Hero 除外） */
  var vh0 = window.innerHeight || 800;
  function walk(box, depth){
    Array.prototype.forEach.call(box.children, function(child){
      if (child.matches(SKIP) || alreadyAnimated(child)) return;
      if (child.querySelector('.reveal')) { if (depth < 3) walk(child, depth + 1); return; }
      if (isGroup(child) && !positioned(child)) {
        var n = 0;
        Array.prototype.forEach.call(child.children, function(k){
          if (k.matches(SKIP) || alreadyAnimated(k)) return;
          tag(k, Math.min(n, 5) * 0.1); n++;
        });
      } else if (depth < 3 && child.children.length > 1 && child.offsetHeight > vh0 * 0.9 && !positioned(child)) {
        walk(child, depth + 1);                          // 太長的區塊拆開，逐段出現
      } else {
        tag(child, 0);
      }
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('section'), function(sec){
    if (sec.parentElement.closest('section')) return;
    if (sec.matches('.hero,.lphero,.ghero,.pagehero,[data-no-reveal]')) return;
    walk(sec.querySelector(':scope > .wrap') || sec, 0);
  });

  /* 頁尾也跟著淡入 */
  document.querySelectorAll('footer .wrap > *').forEach(function(el){ tag(el, 0); });

  /* 2. 原本頁面上的 .reveal 若尚未有觀察者，也一併處理 */
  var srIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (e.isIntersecting){
        e.target.classList.add('sr-in');
        e.target.classList.add('in');
        srIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.sr, .reveal:not(.in)').forEach(function(el){ srIO.observe(el); });
  /* 捲到頁面最底時，剩下還沒出現的（例如頁尾最後一行）一次顯示 */
  window.addEventListener('scroll', function(){
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      document.querySelectorAll('.sr:not(.sr-in), .reveal:not(.in)').forEach(function(el){ el.classList.add('sr-in','in'); });
    }
  }, { passive:true });

  /* 3. 循環動畫：進入畫面才開始播放 */
  var animIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (e.isIntersecting){
        e.target.classList.remove('sr-paused');
        animIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  var vh = window.innerHeight || 800;
  Array.prototype.forEach.call(document.body.querySelectorAll('*'), function(el){
    if (el.closest('header.nav')) return;
    var cs = getComputedStyle(el);
    if (cs.animationName && cs.animationName !== 'none') {
      var r = el.getBoundingClientRect();
      if (r.top > vh * 0.9) {                             // 第一屏以下的才暫停
        el.classList.add('sr-paused');
        animIO.observe(el);
      }
    }
  });
})();
