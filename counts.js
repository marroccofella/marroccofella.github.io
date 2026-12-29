// Aggregate navigation and optional self-reports. Never read search parameters or fragments.
(() => {
  if (location.origin !== 'https://marroccofella.github.io' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || navigator.webdriver) return;
  const known = new Set(['library','skills','42','games','ateroids','jacko','britannic-atlas','cosy-file-detection','manxer-radio','manx-sailings']);
  const endpoint='https://42.uk/library-count.php';
  const options={method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'};
  function send(type, name) {
    fetch(endpoint,{...options,
      keepalive:true, body:type+':'+name
    }).catch(()=>{});
  }
  const panel=document.querySelector('#installed');
  const button=panel?.querySelector('#confirm-install');
  const result=panel?.querySelector('#install-result');
  function setupConfirmation(){
    if(!button || !result) return;
    const key='momm-reported';
    try{ if(localStorage.getItem(key)) return; }catch{}
    panel.hidden=false;
    button.addEventListener('click',async event=>{
      if(!event.isTrusted || button.disabled) return;
      button.disabled=true;
      result.textContent='Sending…';
      try{
        const response=await fetch(endpoint,{...options,
          signal:AbortSignal.timeout(10000), body:'confirm:momm'
        });
        if(response.status===205){
          result.textContent='Privacy preference respected. Nothing recorded.';
          return;
        }
        if(response.status===503){
          result.textContent='Service unavailable. Delivery uncertain.';
          return;
        }
        if(response.status!==204) throw Error();
        try{ localStorage.setItem(key,'yes'); }catch{}
        result.textContent='Thanks for reporting a successful install.';
      }catch{
        result.textContent='Could not confirm delivery. Your installation is unaffected.';
        // A lost response may still have been counted.
      }
    });
  }
  setupConfirmation();
  let visible = false;
  function shown() {
    if (visible || document.visibilityState !== 'visible') return;
    visible = true;
    send('view',location.pathname.startsWith('/library/')?'library':'home');
  }
  document.addEventListener('visibilitychange',shown);
  shown();
  function follow(event) {
    if(event.type==='auxclick' && event.button!==1) return;
    if (!event.isTrusted || event.defaultPrevented) return;
    const link=event.target.closest?.('a[href]');
    if (!link) return;
    const url=link;
    if(url.protocol!=='https:')return;
    if (!['marroccofella.github.io','marroccofella-ops.github.io','github.com'].includes(url.hostname)) return;
    const parts=url.pathname.split('/').filter(Boolean);
    if(url.hostname==='github.com'){
      if(!['marroccofella','marroccofella-ops'].includes(parts.shift())) return;
    }
    const [project,section,file]=parts;
    if(project==='skills' && section==='momm' && file==='install.html') return send('open','install');
    if(project==='review-replay.html') return send('open','demo');
    if(project==='skills' && section==='momm') send('open','momm');
    else if(known.has(project)) send('open',project);
  }
  document.addEventListener('click',follow);
  document.addEventListener('auxclick',follow);
})();
