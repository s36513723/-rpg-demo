(() => {
  'use strict';
  const sources={kit:'../images/lize-parts-preview.webp',body:'../images/lize-face-armor-preview.webp'};
  let loading;
  function load() {
    loading ||= Promise.all(Object.entries(sources).map(async ([name,url])=>{
      const image=new Image();
      image.src=url;
      await image.decode();
      return [name,image];
    })).then(Object.fromEntries).catch(error=>{loading=undefined;throw error});
    return loading;
  }

  function mountLizeMotion(canvas, portrait) {
    const ctx=canvas.getContext('2d');
    if(!ctx) return null;
    let active=true, frame=0, guardStart=-2000;
    const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width=640, height=800;
    canvas.width=width;
    canvas.height=height;

    // Coordinates refer to the full-body cutout used by the still portrait.
    const eyes=[
      {x:280,y:74,width:20,height:17,center:9},
      {x:304,y:64,width:20,height:17,center:9}
    ];
    function renderBlink(amount) {
      for(const eye of eyes) {
        const {x,y,width,height,center}=eye;
        const start=center-2, end=center+2;
        const closeStart=start+amount*1.7, closeEnd=end-amount*1.7;
        ctx.clearRect(x,y,width,height);
        ctx.drawImage(portrait,x,y,width,start,x,y,width,closeStart);
        ctx.drawImage(portrait,x,y+start,width,end-start,x,y+closeStart,width,closeEnd-closeStart);
        ctx.drawImage(portrait,x,y+end,width,height-end,x,y+closeEnd,width,height-closeEnd);
      }
    }

    function drawLizeMotion(now) {
      frame=0;
      if(!active || canvas.hidden || !canvas.isConnected) return;
      const elapsed=now-guardStart;
      const braced=elapsed<850;
      const guard=braced?(animate?Math.sin(Math.PI*elapsed/850):1):0;
      const sway=animate?Math.sin(now*.002)*3:0;
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(portrait,0,0,width,height);
      // Stretch the loose hair toward its anchored edge, then lean into a brief brace.
      for(let y=100;y<600;y+=2) {
        const hair=sway*Math.max(0,1-Math.abs(y-222)/120);
        const lean=guard*9*Math.max(0,1-Math.abs(y-304)/296)**2;
        if(!hair && !lean) continue;
        const anchor=265;
        ctx.clearRect(0,y,width,2);
        ctx.drawImage(portrait,0,y,anchor,2,hair+lean,y,anchor-hair,2);
        ctx.drawImage(portrait,anchor,y,width-anchor,2,anchor+lean,y,width-anchor,2);
      }
      const blink=animate?Math.max(0,1-Math.abs(now%4800-4540)/95):0;
      if(blink) renderBlink(blink);
      if(animate || braced) frame=requestAnimationFrame(drawLizeMotion);
    }
    return {
      ready:portrait.decode().then(()=>active),
      draw:()=>{if(!frame) frame=requestAnimationFrame(drawLizeMotion)},
      guard:()=>{guardStart=performance.now();if(!frame) frame=requestAnimationFrame(drawLizeMotion)},
      stop:()=>{active=false;cancelAnimationFrame(frame)}
    };
  }

  window.LizePreviewAssets={load};
  window.LizePreviewMotion={mount:mountLizeMotion};
})();
