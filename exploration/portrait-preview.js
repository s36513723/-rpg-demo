(() => {
  'use strict';

  const silver = [218, 222, 231];
  const gold = [226, 181, 106];
  const blue = [48, 73, 143];
  const hair = [210, 163, 89];
  const skin = [248, 204, 171];
  const dark = [51, 55, 73];
  const mesh = [];

  function ellipsoid(center, radius, color) {
    const segments = 12;
    const bands = 8;
    const vertices = Array.from({length: bands + 1}, (_, row) => {
      const latitude = Math.PI * row / bands;
      return Array.from({length: segments}, (_, col) => {
        const angle = 2 * Math.PI * col / segments;
        return [
          center[0] + radius[0] * Math.sin(latitude) * Math.cos(angle),
          center[1] + radius[1] * Math.cos(latitude),
          center[2] + radius[2] * Math.sin(latitude) * Math.sin(angle)
        ];
      });
    });
    for (let row = 0; row < bands; row++) {
      for (let col = 0; col < segments; col++) {
        const next = (col + 1) % segments;
        mesh.push({points: [vertices[row][col], vertices[row + 1][col], vertices[row + 1][next], vertices[row][next]], color});
      }
    }
  }

  function plate(outline, front, back, color, edge = color) {
    const near = outline.map(([x, y]) => [x, y, front]);
    const far = outline.map(([x, y]) => [x, y, back]);
    mesh.push({points: near, color}, {points: far.slice().reverse(), color});
    for (let i = 0; i < near.length; i++) {
      const j = (i + 1) % near.length;
      mesh.push({points: [near[i], near[j], far[j], far[i]], color: edge});
    }
  }

  // A stylized model for turning in place. All geometry is drawn in model space.
  plate([[-.33,1.78],[.33,1.78],[.38,.37],[.27,.17],[.07,.33],[-.17,.16],[-.36,.24],[-.41,.52]], -.17, -.24, blue, gold);
  ellipsoid([0,1.8,0],[.085,.14,.08],skin);
  ellipsoid([0,2.04,-.05],[.195,.24,.16],hair);
  ellipsoid([0,1.71,-.13],[.19,.48,.105],hair);
  ellipsoid([0,2.01,.065],[.142,.182,.116],skin);
  for (const side of [-1, 1]) {
    const x = side;
    ellipsoid([x*.12,1.89,.025],[.06,.29,.092],hair);
    ellipsoid([x*.083,2.147,.098],[.105,.073,.082],hair);
    ellipsoid([x*.057,2.034,.169],[.031,.014,.009],[77,89,115]);
    ellipsoid([x*.254,1.685,0],[.14,.095,.13],gold);
    ellipsoid([x*.25,1.705,.01],[.138,.077,.127],silver);
    ellipsoid([x*.317,1.48,-.005],[.077,.205,.077],silver);
    ellipsoid([x*.357,1.242,.03],[.065,.145,.071],gold);
    ellipsoid([x*.367,1.229,.043],[.062,.105,.074],silver);
    ellipsoid([x*.372,1.117,.06],[.045,.061,.057],dark);
    ellipsoid([x*.1,.77,0],[.089,.225,.099],silver);
    ellipsoid([x*.106,.55,.038],[.087,.096,.082],gold);
    ellipsoid([x*.118,.313,.012],[.084,.205,.092],silver);
    ellipsoid([x*.118,.09,.086],[.087,.088,.156],gold);
    ellipsoid([x*.118,.094,.112],[.076,.068,.137],silver);
    plate([[x*.11,1.218],[x*.225,1.258],[x*.288,.91],[x*.174,.825]],.126,.056,blue,gold);
  }
  ellipsoid([0,1.49,.005],[.204,.31,.119],blue);
  ellipsoid([0,1.563,.086],[.211,.194,.11],gold);
  ellipsoid([0,1.58,.115],[.19,.168,.091],silver);
  ellipsoid([0,1.258,.014],[.207,.054,.137],gold);
  plate([[0,1.666],[.05,1.605],[0,1.521],[-.05,1.605]],.217,.193,blue,gold);

  plate([[-.48,1.152],[-.435,1.136],[-.613,.182],[-.685,.08],[-.659,.215]],.139,.094,silver,gold);
  plate([[-.581,1.174],[-.33,1.12],[-.341,1.069],[-.596,1.12]],.161,.074,gold);
  ellipsoid([-.456,1.201,.114],[.034,.099,.037],dark);
  ellipsoid([-.435,1.289,.112],[.033,.036,.037],gold);
  const shield = [[.182,1.48],[.322,1.635],[.501,1.595],[.587,1.459],[.558,1.02],[.404,.794],[.247,1.011]];
  plate(shield,.319,.198,gold,dark);
  plate(shield.map(([x,y])=>[.39+(x-.39)*.86,1.246+(y-1.246)*.88]),.332,.319,silver,gold);
  plate([[.386,1.526],[.471,1.285],[.394,1.044],[.317,1.282]],.35,.326,gold);
  plate([[.391,1.431],[.444,1.283],[.394,1.129],[.344,1.279]],.359,.347,blue);

  let mode = 'still';
  let angle = -.23;

  function draw(canvas) {
    if (!canvas || canvas.hidden) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(bounds.width * ratio);
    const height = Math.round(bounds.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext('2d');
    if (!context) return;
    const scale = Math.min(width * .64, height * .39);
    const floor = height * .929;
    const cx = width / 2;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(cx, floor);
    context.scale(scale * .46, scale * .11);
    const shadow = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, '#15141975');
    shadow.addColorStop(1, '#15141900');
    context.fillStyle = shadow;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
    const sine = Math.sin(angle), cosine = Math.cos(angle);
    const faces = mesh.map(({points, color}) => {
      const rotated = points.map(([x,y,z]) => [x*cosine+z*sine, y, z*cosine-x*sine]);
      const depth = rotated.reduce((sum, [,y,z]) => sum+z+y*.07, 0)/rotated.length;
      return {rotated, depth, color};
    }).sort((a,b) => a.depth-b.depth);
    for (const {rotated, color} of faces) {
      const [p, q, r] = rotated;
      const a = q.map((x,i) => x-p[i]), b = r.map((x,i) => x-p[i]);
      const normal = [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
      const length = Math.hypot(...normal) || 1;
      const light = .62 + .38 * Math.abs((normal[0]*-.40+normal[1]*.49+normal[2]*.77)/length);
      context.fillStyle = 'rgb(' + color.map(value => Math.round(value*light)).join(',') + ')';
      context.beginPath();
      rotated.forEach(([x,y,z], i) => {
        const point = [cx+x*scale,floor-(y-z*.07)*scale];
        if (i) context.lineTo(...point); else context.moveTo(...point);
      });
      context.closePath();
      context.fill();
      context.strokeStyle = context.fillStyle;
      context.lineWidth = .65;
      context.stroke();
    }
  }

  const resize = new ResizeObserver(([entry]) => draw(entry.target));
  function mount(panel, actorId) {
    resize.disconnect();
    if (actorId !== 1 || !panel.querySelector('.character-equipment-shell')) return;
    const portrait = panel.querySelector('.actor-backdrop');
    const image = portrait?.querySelector('img');
    const head = panel.querySelector('.panel-head');
    if (!image || !head) return;
    const controls = document.createElement('div');
    controls.className = 'portrait-mode';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'リゼの表示');
    const orbit = document.createElement('div');
    orbit.className = 'portrait-orbit';
    orbit.tabIndex = 0;
    orbit.setAttribute('role', 'group');
    orbit.setAttribute('aria-label', '3D試作。ドラッグまたは左右キーで回転');
    const canvas = document.createElement('canvas');
    canvas.className = 'portrait-model';
    portrait.append(canvas);
    panel.append(orbit);
    head.append(controls);
    const hint = document.createElement('span');
    hint.className = 'portrait-mode-hint';
    hint.setAttribute('role', 'status');
    panel.append(hint);
    const captions = {still:'2D', motion:'2Dアニメ試作', model:'3D試作'};
    const messages = {still:'', motion:'待機モーション試作', model:'ドラッグ・左右キーで回転'};
    for (const [key, label] of Object.entries(captions)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.previewMode = key;
      button.textContent = label;
      button.addEventListener('click', () => { mode = key; update(); });
      controls.append(button);
    }
    function update() {
      const showModel = mode === 'model';
      image.classList.toggle('portrait-motion', mode === 'motion');
      image.hidden = showModel;
      canvas.hidden = orbit.hidden = !showModel;
      hint.hidden = mode === 'still';
      hint.textContent = messages[mode];
      for (const button of controls.children) {
        button.setAttribute('aria-pressed', String(button.dataset.previewMode === mode));
      }
      if (showModel) draw(canvas);
    }
    let dragX = null;
    orbit.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragX = event.clientX;
      orbit.setPointerCapture(event.pointerId);
    });
    orbit.addEventListener('pointermove', event => {
      if (dragX === null || !orbit.hasPointerCapture(event.pointerId)) return;
      angle += (event.clientX - dragX) * 3.6 / orbit.getBoundingClientRect().width;
      dragX = event.clientX;
      draw(canvas);
    });
    orbit.addEventListener('lostpointercapture', () => { dragX = null; });
    orbit.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      angle += event.key === 'ArrowRight' ? .18 : -.18;
      draw(canvas);
    });
    resize.observe(canvas);
    update();
  }

  window.LizePortraitPreview = {mount};
})();
