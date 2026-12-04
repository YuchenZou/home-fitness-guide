'use strict';
// Install prompt and offline/update status. No personal workout data leaves the device.
(() => {
  const panel=document.getElementById('pwa-panel');
  const heading=document.getElementById('pwa-heading');
  const status=document.getElementById('pwa-status');
  const install=document.getElementById('pwa-install');
  const update=document.getElementById('pwa-update');
  const help=document.getElementById('pwa-help');
  if(!panel||!status||!install||!update||!help)return;
  // Independent of OS/browser font preferences; keep the choice on this device only.
  const fontButton=document.getElementById('font-size-toggle');
  const FONT_PREF='home-fitness-guide.font-scale.v1';
  let largeText=false;
  try{largeText=localStorage.getItem(FONT_PREF)==='large';}catch{}
  function renderFontSize(){
    document.documentElement.dataset.fontScale=largeText?'large':'standard';
    if(!fontButton)return;
    fontButton.textContent=largeText?'标准字':'大字';
    fontButton.setAttribute('aria-pressed',String(largeText));
    fontButton.setAttribute('aria-label',largeText?'恢复标准字体':'开启大字模式');
  }
  renderFontSize();
  fontButton?.addEventListener('click',()=>{
    largeText=!largeText;
    try{localStorage.setItem(FONT_PREF,largeText?'large':'standard');}catch{}
    renderFontSize();
  });
  let prompt=null, registration=null, offlineReady=false, checked=false, updating=false, updateAvailable=false, installedThisSession=false;
  let lastCheck=0;
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  function render() {
    panel.hidden=false;
    const isInstalled=standalone()||installedThisSession;
    heading.textContent=isInstalled?'居家健身':'手机使用';
    install.hidden=isInstalled||updating;
    if(isInstalled)help.hidden=true;
    update.hidden=!updateAvailable||updating;
    if(updating)status.textContent='正在更新，训练记录会保留…';
    else if(updateAvailable)status.textContent='有新版，重新打开后可更新；也可现在更新。';
    else if(navigator.onLine===false)status.textContent=offlineReady?'离线模式 · 动画、中文配音和记录可用。':!checked?'离线模式 · 正在检查本机缓存…':'离线资源尚未完整，请联网后重新打开。';
    else if(offlineReady)status.textContent='离线内容已就绪 · 真人视频需联网。';
    else if(checked)status.textContent='尚未完成离线准备；仍可联网使用。';
    else status.textContent='初次联网准备离线内容，请稍候…';
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();prompt=event;render();
  });
  window.addEventListener('appinstalled',()=>{installedThisSession=true;prompt=null;help.hidden=true;render();});
  install.addEventListener('click',async()=>{
    if(prompt){
      const event=prompt;prompt=null;
      try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome==='accepted')installedThisSession=true;help.hidden=true;}catch{help.hidden=false;}
    }else help.hidden=!help.hidden;
    render();
  });
  function showUpdate() {updateAvailable=true;render();}
  update.addEventListener('click',()=>{
    const waiting=registration?.waiting;
    if(!waiting)return;
    // User explicitly chooses the reload, so do not lose unsaved inputs silently.
    if(!window.confirm('更新会重新打开手册，已保存的训练记录不会丢失。请先保存未完成的记录。现在更新吗？'))return;
    updating=true;render();
    waiting.postMessage({type:'ACTIVATE_UPDATE'});
    setTimeout(()=>{if(updating){updating=false;render();}},15000);
  });
  function verifyOffline(worker) {
    if(!worker){checked=true;render();return;}
    const channel=new MessageChannel();
    let done=false;
    const finish=ready=>{if(done)return;done=true;clearTimeout(timer);offlineReady=ready;checked=true;render();channel.port1.close();};
    const timer=setTimeout(()=>finish(false),5000);
    channel.port1.onmessage=event=>finish(event.data?.ready===true);
    try{worker.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);}catch{finish(false);}
  }
  function checkForUpdate(force=false) {
    if(!registration||navigator.onLine===false)return;
    if(!force&&Date.now()-lastCheck<5*60*1000)return;
    lastCheck=Date.now();registration.update().catch(()=>{});
  }
  const networkChanged=()=>{render();if(navigator.onLine!==false)checkForUpdate(true);};
  window.addEventListener('online',networkChanged);
  window.addEventListener('offline',networkChanged);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForUpdate();});
  if(!('serviceWorker' in navigator)||!window.isSecureContext){
    checked=true;
    render();status.textContent='可直接浏览；离线安装需使用支持 PWA 的 HTTPS 浏览器。';
    return;
  }
  let hasController=Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(updating){location.reload();return;}
    if(!hasController){hasController=true;verifyOffline(navigator.serviceWorker.controller);}
    else {updateAvailable=false;verifyOffline(navigator.serviceWorker.controller);}
  });
  render();
  if(navigator.serviceWorker.controller)verifyOffline(navigator.serviceWorker.controller);
  const acquireRegistration=navigator.onLine===false?navigator.serviceWorker.getRegistration():navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  acquireRegistration.then(reg=>{
    if(!reg){checked=true;render();return;}
    registration=reg;
    if(reg.waiting&&navigator.serviceWorker.controller)showUpdate();
    reg.addEventListener('updatefound',()=>{
      const installing=reg.installing;if(!installing)return;
      installing.addEventListener('statechange',()=>{
        if(installing.state==='installed'&&navigator.serviceWorker.controller)showUpdate();
        if(installing.state==='redundant'&&!offlineReady){checked=true;render();}
      });
    });
    if(reg.active)verifyOffline(reg.active);
    navigator.serviceWorker.ready.then(ready=>{verifyOffline(ready.active);if(ready.waiting&&navigator.serviceWorker.controller)showUpdate();});
    checkForUpdate(true);
  }).catch(()=>{checked=true;render();status.textContent='离线安装暂不可用；网页仍可联网使用。';});
})();
