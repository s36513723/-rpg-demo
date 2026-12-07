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
    const segments = 20;
    const bands = 14;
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
        const points = [vertices[row][col], vertices[row + 1][col], vertices[row + 1][next], vertices[row][next]];
        const normals = points.map(point => point.map((value, axis) => (value - center[axis]) / radius[axis] ** 2));
        mesh.push({points, normals, color});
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
  ellipsoid([0,2.075,-.047],[.177,.213,.16],hair);
  ellipsoid([0,1.71,-.13],[.19,.48,.105],hair);
  ellipsoid([0,2.019,.065],[.129,.161,.116],skin);
  for (const side of [-1, 1]) {
    const x = side;
    ellipsoid([x*.12,1.89,.025],[.06,.29,.092],hair);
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
  // Remove the original flat cape. Make draped surfaces with real folds.
  mesh.splice(0, 10);
  function fabric(left, right, top, hem, depth, color, trim) {
    const rows = 12, cols = 24;
    const verts = Array.from({length:rows+1},(_,j) => Array.from({length:cols+1},(_,i)=>{
      const t=j/rows, u=i/cols;
      const x=left+(right-left)*u;
      const spread=1+.6*t;
      const ripple=Math.sin(u*9*Math.PI+1.6*t);
      const y=top*(1-t)+hem*t+.105*Math.sin(u*8*Math.PI)*t*t;
      const z=depth-.065*ripple*Math.sin(t*Math.PI*.8)-.16*t*t;
      return [x*spread,y,z];
    }));
    for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
      const edge=i===0 || i===cols-1 || j===rows-1;
      mesh.push({points:[verts[j][i],verts[j+1][i],verts[j+1][i+1],verts[j][i+1]],color:edge?trim:color});
    }
  }
  fabric(-.35,.35,1.72,.21,-.24,[42,61,127],gold);
  fabric(-.3,-.14,1.635,.29,-.06,[237,224,203],gold);
  fabric(.14,.3,1.635,.29,-.06,[237,224,203],gold);
  fabric(-.25,-.08,1.24,.39,.078,[40,67,148],gold);
  fabric(.08,.25,1.24,.39,.078,[40,67,148],gold);
  fabric(-.105,.105,1.24,.31,.065,[237,224,203],gold);

  // Sweep tapered strands along curved paths so the fringe and curls keep their volume in profile.
  function hairStrand(start, bend, end, width, depth, tint) {
    const bands=20, sides=10;
    const rings=Array.from({length:bands+1},(_,row)=>{
      const t=row/bands, a=1-t;
      const center=start.map((value,axis)=>a*a*value+2*a*t*bend[axis]+t*t*end[axis]);
      const shape=.025+.975*Math.sin(Math.PI*(.2+.8*t))**.65;
      const tangentX=a*(bend[0]-start[0])+t*(end[0]-bend[0]);
      const tangentY=a*(bend[1]-start[1])+t*(end[1]-bend[1]);
      const length=Math.hypot(tangentX,tangentY)||1;
      const across=[-tangentY/length,tangentX/length];
      return Array.from({length:sides},(_,col)=>{
        const angle=2*Math.PI*col/sides;
        const offset=width*shape*Math.cos(angle);
        return {
          point:[center[0]+across[0]*offset,center[1]+across[1]*offset,center[2]+depth*shape*Math.sin(angle)],
          normal:[across[0]*Math.cos(angle)/width,across[1]*Math.cos(angle)/width,Math.sin(angle)/depth]
        };
      });
    });
    for (let row=0;row<bands;row++) for (let col=0;col<sides;col++) {
      const next=(col+1)%sides;
      const corners=[rings[row][col],rings[row+1][col],rings[row+1][next],rings[row][next]];
      mesh.push({points:corners.map(c=>c.point),normals:corners.map(c=>c.normal),color:tint});
    }
  }
  const blonde=[235,191,128], paleGold=[249,211,153];
  for (const side of [-1,1]) {
    for (let i=0;i<6;i++) {
      hairStrand([side*(.045+i*.018),2.195-i*.015,-.095-i*.011],
        [side*(.23+i*.028),1.88-i*.046,-.19-i*.021],
        [side*(.23+i*.037),1.47-i*.053,-.12-i*.042],.043,.032,i%2?hair:blonde);
    }
    hairStrand([side*.103,2.192,.068],[side*.211,2.026,.152],[side*.133,1.808,.103],.043,.027,blonde);
    hairStrand([side*.14,2.126,.045],[side*.216,1.923,.059],[side*.223,1.714,.015],.035,.022,paleGold);
  }
  hairStrand([-.019,2.224,.071],[-.032,2.144,.189],[-.159,2.064,.122],.043,.026,blonde);
  hairStrand([.013,2.224,.073],[.063,2.168,.196],[.142,2.035,.134],.048,.025,paleGold);
  hairStrand([.042,2.225,.043],[.129,2.159,.151],[.173,2.064,.089],.033,.025,blonde);
  for (const side of [-1,1]) {
    const x=side*.057;
    ellipsoid([x,2.034,.176],[.034,.017,.011],[248,240,229]);
    ellipsoid([x,2.035,.184],[.016,.018,.007],[164,107,63]);
    ellipsoid([x,2.036,.190],[.0065,.012,.004],[84,50,39]);
    ellipsoid([x-.004,2.044,.193],[.0034,.004,.003],[255,249,228]);
    plate([[x-.033,2.044],[x-.012,2.056],[x+.021,2.053],[x+.035,2.042],[x+.021,2.047],[x-.012,2.050]],.182,.175,[106,65,53]);
  }
  ellipsoid([0,1.997,.184],[.029,.029,.019],[251,208,173]);
  ellipsoid([0,1.948,.179],[.027,.006,.008],[168,96,86]);
  for (let i=0;i<5;i++) {
    const a=2*Math.PI*i/5;
    ellipsoid([.146+Math.cos(a)*.038,2.148+Math.sin(a)*.036,.078],[.025,.026,.017],[249,236,210]);
  }
  ellipsoid([.146,2.148,.095],[.018,.017,.019],gold);
  mesh.push({points:[[.150,1.654,.348],[.150,.775,.348],[.621,.775,.348],[.621,1.654,.348]],
    color:[255,255,255], uv:[[0,0],[0,1],[1,1],[1,0]], image:'shield'});
  mesh.push({points:[[-.596,1.331,.174],[-.822,.045,.174],[-.519,.045,.174],[-.293,1.331,.174]],
    color:[255,255,255], uv:[[0,0],[0,1],[1,1],[1,0]], image:'sword'});
  // Wrap the breastplate illustration around a shallow curve over the chest.
  const columnCount=12;
  for(let col=0; col<columnCount; col++){
    const u=col/columnCount,v=(col+1)/columnCount;
    const surface=t=>[.23*(2*t-1), .17+.107*(1-(2*t-1)**2)];
    const [x,z]=surface(u),[x1,z1]=surface(v);
    mesh.push({points:[[x,1.798,z],[x,1.035,z],[x1,1.035,z1],[x1,1.798,z1]],
      color:[255,255,255],uv:[[u,0],[u,1],[v,1],[v,0]],image:'armor'});
  }

  const pieces = {
    shield: { sheet:'kit', sx:625, sy:472, width:218, height:508, x:0 },
    sword: { sheet:'kit', sx:220, sy:449, width:144, height:564, x:222 },
    armor: { sheet:'body', sx:137, sy:561, width:390, height:595, x:370 }
  };

  function modelVertices() {
    const vertices=[];
    for(const face of mesh) {
      const {points,normals,color,uv,image}=face;
      const piece=pieces[image];
      for(let i=1;i<points.length-1;i++) {
        const corners=[0,i,i+1];
        const [p,q,r]=corners.map(j=>points[j]);
        const a=q.map((v,j)=>v-p[j]),b=r.map((v,j)=>v-p[j]);
        const normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
        const length=Math.hypot(...normal);
        if(length<1e-8) continue;
        for(const j of corners) {
          const tex=piece?[(piece.x+uv[j][0]*piece.width)/760,uv[j][1]*piece.height/600]:[0,0];
          const shadingNormal = normals?.[j] ?? normal;
          const magnitude = Math.hypot(...shadingNormal);
          vertices.push(...points[j],...shadingNormal.map(v=>v/magnitude),...color.map(v=>v/255),...tex,piece?1:0);
        }
      }
    }
    return new Float32Array(vertices);
  }
  let packed;

  const vertex = `
    attribute vec3 pos,norm,color;
    attribute vec2 uv;
    attribute float textured;
    uniform float angle;
    uniform vec2 scale;
    varying vec3 normal,paint;
    varying vec2 texcoord;
    varying float usesArt;
    vec3 turn(vec3 a) {
      return vec3(a.x*cos(angle)+a.z*sin(angle),a.y,a.z*cos(angle)-a.x*sin(angle));
    }
    void main() {
      vec3 p=turn(pos);
      normal=turn(norm);
      paint=color;
      texcoord=uv;
      usesArt=textured;
      gl_Position=vec4(p.x*scale.x,(p.y-.07*p.z)*scale.y-.84,-p.z*.7-p.y*.02,1.0);
    }`;
  const fragment = `
    precision mediump float;
    uniform sampler2D art;
    varying vec3 normal,paint;
    varying vec2 texcoord;
    varying float usesArt;
    void main() {
      float light=abs(dot(normalize(normal),normalize(vec3(-.4,.49,.77))));
      float band=.64+.12*step(.28,light)+.13*step(.55,light)+.11*step(.8,light);
      vec3 color=paint;
      if(usesArt>.5) {
        if(!gl_FrontFacing) discard;
        vec4 ink=texture2D(art,texcoord);
        if(ink.a<.35) discard;
        color=ink.rgb;
        band=.85+.15*light;
      }
      gl_FragColor=vec4(color*band,1.0);
    }`;

  function mountLizeModel(canvas) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
    if(!gl) return null;
    function compile(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        throw new Error('Unable to compile character preview');
      }
      return shader;
    }
    const program=gl.createProgram();
    const vertexShader=compile(gl.VERTEX_SHADER,vertex);
    const fragmentShader=compile(gl.FRAGMENT_SHADER,fragment);
    gl.attachShader(program,vertexShader);
    gl.attachShader(program,fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      throw new Error('Unable to link character preview');
    }
    gl.useProgram(program);
    packed ||= modelVertices();
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
    for (const [name,size,offset] of [['pos',3,0],['norm',3,12],['color',3,24],['uv',2,36],['textured',1,44]]) {
      const attr=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,size,gl.FLOAT,false,48,offset);
    }
    const scale=gl.getUniformLocation(program,'scale'), view=gl.getUniformLocation(program,'angle');
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    let active=true, ready=false, angle=-.2;
    const readyPromise=window.LizePreviewAssets.load().then(images=>{
      if(!active) return false;
      const atlas=document.createElement('canvas');
      atlas.width=760;
      atlas.height=600;
      const art=atlas.getContext('2d');
      for(const {sheet,sx,sy,width,height,x} of Object.values(pieces)) {
        art.drawImage(images[sheet],sx,sy,width,height,x,0,width,height);
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
      return ready=true;
    });
    function drawLizeModel(nextAngle=angle) {
      angle=nextAngle;
      if(!active || !ready || canvas.hidden) return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
      if(!w || !h) return;
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(view,angle);
      gl.uniform2f(scale,.75*h/w,.75);
      gl.drawArrays(gl.TRIANGLES,0,packed.length/12);
    }
    function stopLizeModel() {
      active=false;
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    }
    return {ready:readyPromise,draw:drawLizeModel,stop:stopLizeModel};
  }
  window.LizePreviewModel={mount:mountLizeModel};
})();
