(() => {
  'use strict';
  let mode='still', angle=-.2, dispose=()=>{};
  const captions={still:'2D',motion:'2Dアニメ試作',model:'3D試作'};

  function mount(panel,actorId) {
    dispose();
    dispose=()=>{};
    if(actorId!==1 || !panel.querySelector('.character-equipment-shell')) return;
    const portrait=panel.querySelector('.actor-backdrop');
    const image=portrait?.querySelector('img');
    const head=panel.querySelector('.panel-head');
    if(!image || !head) return;

    const controls=document.createElement('div');
    controls.className='portrait-mode';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','リゼの表示');
    const orbit=document.createElement('div');
    orbit.className='portrait-orbit';
    orbit.tabIndex=0;
    orbit.setAttribute('role','group');
    orbit.setAttribute('aria-label','3D試作。ドラッグまたは左右キーで回転');
    const hint=document.createElement('span');
    hint.className='portrait-mode-hint';
    hint.setAttribute('role','status');
    const guard=document.createElement('button');
    guard.type='button';
    guard.className='portrait-mode-hint portrait-react';
    guard.textContent='盾を構える';
    panel.append(orbit,hint,guard);
    head.append(controls);
    let preview, canvas, dragX=null;
    const resize=new ResizeObserver(()=>preview?.draw(angle));
    function stop() {
      resize.disconnect();
      preview?.stop();
      preview=null;
      canvas?.remove();
      canvas=null;
      dragX=null;
    }
    dispose=stop;
    function reflect() {
      for(const button of controls.children)
        button.setAttribute('aria-pressed',String(button.dataset.previewMode===mode));
    }
    function update() {
      stop();
      reflect();
      image.hidden=false;
      orbit.hidden=guard.hidden=true;
      hint.hidden=mode==='still';
      if(mode==='still') return;
      const model=mode==='model';
      hint.textContent='読み込み中';
      const surface=document.createElement('canvas');
      surface.className='portrait-model'+(model?'':' portrait-parts');
      surface.hidden=true;
      canvas=surface;
      portrait.append(canvas);
      function fallback() {
        if(canvas!==surface) return;
        stop();
        mode='still';
        reflect();
        hint.textContent='試作を読み込めませんでした';
      }
      try {
        preview=(model?window.LizePreviewModel:window.LizePreviewMotion)?.mount(canvas);
      } catch {
        fallback();return;
      }
      if(!preview){fallback();return;}
      const current=preview;
      current.ready.then(ready=>{
        if(!ready || preview!==current || !canvas?.isConnected) return;
        image.hidden=true;
        canvas.hidden=false;
        hint.hidden=!model;
        orbit.hidden=!model;
        guard.hidden=model;
        hint.textContent='ドラッグ・左右キーで回転';
        if(model) resize.observe(canvas);
        current.draw(angle);
      }).catch(fallback);
    }
    for(const [key,label] of Object.entries(captions)) {
      const button=document.createElement('button');
      button.type='button';
      button.dataset.previewMode=key;
      button.textContent=label;
      button.addEventListener('click',()=>{if(mode!==key){mode=key;update()}});
      controls.append(button);
    }
    guard.addEventListener('click',()=>preview?.guard?.());
    orbit.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || event.button!==0) return;
      dragX=event.clientX;
      orbit.setPointerCapture(event.pointerId);
    });
    orbit.addEventListener('pointermove',event=>{
      if(dragX===null || !orbit.hasPointerCapture(event.pointerId)) return;
      angle+=(event.clientX-dragX)*3.6/orbit.getBoundingClientRect().width;
      dragX=event.clientX;
      preview?.draw(angle);
    });
    orbit.addEventListener('lostpointercapture',()=>{dragX=null});
    orbit.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      angle+=event.key==='ArrowRight'?.18:-.18;
      preview?.draw(angle);
    });
    update();
  }

  window.LizePortraitPreview={mount};
})();
