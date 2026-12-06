/* ConvertKit（Kit）表單：直接寫在網頁裡的版本
   - 送出時在背景傳給 Kit，成功後在原地顯示提示，不用跳頁
   - 背景傳送失敗時，改用一般方式送出（會開新分頁到 Kit 的確認頁） */
(function(){
  document.querySelectorAll('form[data-kit]').forEach(function(form){
    form.addEventListener('submit', function(ev){
      if (!window.fetch || form.dataset.fallback) return;     // 讓瀏覽器照一般方式送出
      ev.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      var ok  = form.querySelector('.ok');
      var err = form.querySelector('.kitform__err');
      if (btn){ btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = '送出中…'; }
      if (err) err.hidden = true;
      fetch(form.action, { method:'POST', body:new FormData(form), headers:{ 'Accept':'application/json' } })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, j:j }; }); })
        .then(function(res){
          if (res.ok && (!res.j.status || res.j.status === 'success')) {
            form.classList.add('is-done');
            if (ok) ok.classList.add('show');
          } else {
            if (err){ err.textContent = (res.j && res.j.errors && res.j.errors.messages && res.j.errors.messages[0]) || '送出失敗，請確認 Email 格式後再試一次。'; err.hidden = false; }
          }
        })
        .catch(function(){
          form.dataset.fallback = '1';
          form.submit();
        })
        .finally(function(){
          if (btn){ btn.disabled = false; btn.textContent = btn.dataset.label; }
        });
    });
  });
})();
