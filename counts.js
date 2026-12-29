// Aggregate library navigation only. Never read search parameters or fragments.
(() => {
  if (location.origin !== 'https://marroccofella.github.io' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || navigator.webdriver) return;
  const known = new Set(['library','skills','42','games','ateroids','jacko','britannic-atlas','cosy-file-detection','manxer-radio','manx-sailings']);
  function send(type, name) {
    fetch('https://42.uk/library-count.php', {
      method:'POST', mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
      keepalive:true, body:type+':'+name
    }).catch(()=>{});
  }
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
