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

  function mountLizeMotion(canvas) {
    canvas.width=500;
    canvas.height=610;
    const ctx=canvas.getContext('2d');
    if(!ctx) return null;
    let active=true, frame=0, guardStart=-2000, images;
    const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function part(image,crop,box,x=0,y=0,turn=0) {
      const [left,top,width,height]=box;
      ctx.save();
      ctx.translate(left+width/2+x,top+y);
      ctx.rotate(turn);
      ctx.drawImage(image,...crop,-width/2,0,width,height);
      ctx.restore();
    }
    function drawLizeMotion(now) {
      frame=0;
      if(!active || !images || canvas.hidden || !canvas.getClientRects().length) return;
      const {kit,body}=images;
      const t=now/1000;
      const breath=animate?Math.sin(t*1.65)*2.8:0;
      const ripple=animate?Math.sin(t*1.9)*.027:0;
      const elapsed=now-guardStart;
      const braced=elapsed<1000;
      const guard=braced?(animate?Math.sin(Math.PI*elapsed/1000)**1.4:1):0;
      const closed=animate && now%5200>4910 && now%5200<5040;
      ctx.clearRect(0,0,500,610);
      part(kit,[991,459,453,556],[25,264,450,552],0,breath,ripple*.45);
      part(kit,[675,8,131,440],[108,169,83,281],0,breath*.4,ripple);
      part(kit,[1189,8,119,435],[319,165,76,278],0,breath*.4,-ripple);
      part(body,[137,561,390,595],[133,300,234,357],0,breath);
      part(body,[797,583,158,567],[107,323,92,330],-3*guard,breath,.14+.05*guard);
      part(body,[1028,580,148,573],[305,319,87,336],-20*guard,breath-38*guard,-.15-.22*guard);
      part(body,[134+(closed?656:0),23,391,514],[153,62,194,255],0,breath*.45);
      part(kit,[115,44,374,319],[137,34,226,193],0,breath*.45,ripple*.12);
      part(kit,[220,449,144,564],[91,495,65,255],0,breath,-.19);
      part(kit,[625,472,218,508],[299,406,156,363],-42*guard,breath-48*guard,-.14-.13*guard);
      if(animate || braced) frame=requestAnimationFrame(drawLizeMotion);
    }
    const ready=load().then(result=>{images=result;return active});
    return {
      ready,
      draw:()=>{if(!frame) frame=requestAnimationFrame(drawLizeMotion)},
      guard:()=>{guardStart=performance.now();if(!frame) frame=requestAnimationFrame(drawLizeMotion)},
      stop:()=>{active=false;cancelAnimationFrame(frame)}
    };
  }

  window.LizePreviewAssets={load};
  window.LizePreviewMotion={mount:mountLizeMotion};
})();
