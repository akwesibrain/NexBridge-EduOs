import * as T from "three";

const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
function range(p,a,b){return ease((p-a)/(b-a));}
const stops=[
  [0,[0,4.6,30],[0,4.8,1]],
  [.15,[0,4.25,26],[0,4.4,1]],
  [.33,[0,2.25,9.5],[0,2.1,1]],
  [.37,[0,1.9,6.1],[0,1.9,-2]],
  [.45,[0,1.83,-1.9],[1.5,2,-5.5]],
  [.49,[0,1.9,2.7],[.35,2.0,-3.6]],
  [.525,[0,2,9.2],[0,3.4,1]],
  [.59,[16,18,31],[0,7,0]],
  [.76,[20,23,37],[0,8.7,0]],
  [.84,[12,13,32],[0,5.7,0]],
  [.92,[4,8,38],[0,4.4,0]],
  [1,[4,8,38],[0,4.4,0]]
];
const colors={chalk:0xeadac0,trim:0xf1e5ce,cedar:0x68493a,navy:0x193245,glass:0x79999d,inside:0xe1c9a6,brass:0xbc9459,grass:0x637653,slate:0x4e545d,cement:0xbcb0a1};
const seed=(n)=>()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};

export function createCampus(canvas,{onLost=()=>{},lightweight=false}={}){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:!lightweight,powerPreference:"low-power"});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  renderer.shadowMap.enabled=!lightweight;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const world=new T.Scene(), camera=new T.PerspectiveCamera(43,1,.12,120);
  const morning=new T.Color(0xc9d9df), studio=new T.Color(0x1a2d46), haze=new T.Color();
  world.background=morning.clone();
  world.fog=new T.FogExp2(morning,.011);
  const hemi=new T.HemisphereLight(0xf1e6d3,0x675c4d,2.05);
  const sun=new T.DirectionalLight(0xffe1ba,2.7);
  sun.position.set(-16,24,15);sun.castShadow=!lightweight;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:20,bottom:-20,near:1,far:65});
  sun.shadow.bias=-.00055;sun.shadow.normalBias=.028;
  const fill=new T.DirectionalLight(0xa9c5ff,1.0);fill.position.set(17,12,-13);
  const reception=new T.PointLight(0xffd5a2,33,16,1.75);reception.position.set(0,3.1,1);
  world.add(hemi,sun,fill,reception);
  const geo=new Set(), mats=new Set(), textures=new Set();
  function texture(w,h,paint){
    const c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.add(t);return t;
  }
  const rng=seed(144);
  function courses(g,w,h,brick){
    const cols=brick?35:27, rows=brick?14:18, dx=w/cols,dy=h/rows;
    g.fillStyle=brick?"#b7a292":"#3e4347";g.fillRect(0,0,w,h);
    for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
      const a=rng(), rr=brick?120+a*56:54+a*26;
      g.fillStyle="rgb("+rr+" "+(brick?rr*.61:rr*1.02)+" "+(brick?rr*.44:rr*1.09)+")";
      const l=(x+(y%2)*.5)*dx,top=y*dy;
      g.fillRect(l+1,top+1,dx-2,dy-1.6);
      g.fillStyle=brick?"#ead0aa24":"#dee4f025";g.fillRect(l+1,top+1,dx-2,1.5);
    }
    for(let i=0;i<4200;i++){const a=rng();g.fillStyle=a>.5?"#ffecce19":"#18203623";g.fillRect(rng()*w,rng()*h,1+rng()*2,1);}
  }
  const brick=texture(768,320,(g,w,h)=>courses(g,w,h,true));
  const slate=texture(512,384,(g,w,h)=>courses(g,w,h,false));
  const wood=texture(256,512,(g,w,h)=>{
    g.fillStyle="#ad8862";g.fillRect(0,0,w,h);
    for(let x=0;x<20;x++){g.fillStyle=x%3===0?"#82624770":"#e9bd8c25";g.fillRect((x/20)*w,0,1+(x%4),h);}
    for(let i=0;i<1300;i++){g.fillStyle=rng()>.5?"#f6dcad25":"#573e2750";g.fillRect(rng()*w,rng()*h,1,2+rng()*8);}
  });
  const grain=texture(256,256,(g,w,h)=>{
    g.fillStyle="#8b9470";g.fillRect(0,0,w,h);
    for(let i=0;i<9500;i++){g.fillStyle=rng()>.51?"#28342325":"#ccd6a134";g.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng()*2);}
  });grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(14,14);
  function material(color,map){const m=new T.MeshStandardMaterial({color,map,roughness:map?.isTexture ? .5 : .77});mats.add(m);return m;}
  const m={};
  for(const [name,color] of Object.entries(colors))m[name]=material(color,null);
  Object.assign(m,{brick:material(0xffffff,brick),roof:material(0xffffff,slate),wood:material(0xffffff,wood),lawn:material(0x829169,grain),bark:material(0x5c4b3a,null),foliage:material(0x536b49,null),foliage2:material(0x76855a,null),foliage3:material(0x3e563c,null),counter:material(0xf1dfbf,null),step:material(0xad9d86,null),window:material(0x344e58,null),windowLight:material(0xa98b68,null),rug:material(0x46606b,null)});
  m.window.metalness=.24;m.window.roughness=.31;
  m.windowLight.emissive.setHex(0xa06123);m.windowLight.emissiveIntensity=.2;
  const veil=new T.MeshBasicMaterial({color:0x392e23,transparent:true,opacity:.17,depthWrite:false});
  mats.add(veil);
  const unit=new T.BoxGeometry(1,1,1), sphere=new T.IcosahedronGeometry(1,1), cylinder=new T.CylinderGeometry(.78,1,1,7), dome=new T.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI/2);
  [unit,sphere,cylinder,dome].forEach(g=>geo.add(g));
  const pending=new Map();
  const temp=new T.Object3D();
  function queue(group,g,mat,x,y,z,w,h,d,ry=0,rz=0,shade){
    let set=pending.get(group);if(!set){set=new Map();pending.set(group,set);}
    const key=g.uuid+mat.uuid;let batch=set.get(key);if(!batch){batch={g,mat,items:[]};set.set(key,batch);}
    batch.items.push({x,y,z,w,h,d,ry,rz,shade});
  }
  const box=(a,b,x,y,z,w,h,d,r=0)=>queue(a,unit,b,x,y,z,w,h,d,r);
  function group(parent){const g=new T.Group();parent.add(g);return g;}
  function flush(){
    for(const [group,set] of pending)for(const {g,mat,items} of set.values()){
      const mesh=new T.InstancedMesh(g,mat,items.length);
      for(let i=0;i<items.length;i++){const o=items[i];temp.position.set(o.x,o.y,o.z);temp.scale.set(o.w,o.h,o.d);temp.rotation.set(0,o.ry,o.rz);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);if(o.shade)mesh.setColorAt(i,new T.Color(o.shade));}
      mesh.castShadow=mat!==m.lawn;mesh.receiveShadow=true;group.add(mesh);
    }
    pending.clear();
  }
  function windows(g,x,y,z,side=0,w=1.15,h=1.66){
    const frame=(a,b,c,W,H,D,mat)=>{const X=side?x+c*side:x+a,Z=side?z-a*side:z+c;box(g,mat,X,y+b,Z,W,H,D,side*Math.PI/2);};
    frame(0,0,.05,w+.16,h+.18,.13,m.trim);
    frame(0,0,.14,w,h,.05,m.window);
    frame(-w*.23,h*.20,.173,w*.36,h*.43,.015,m.glass);
    frame(w*.23,-h*.20,.174,w*.37,h*.40,.015,m.windowLight);
    for(const a of [-.36,-.12,.12,.36])frame(a*w,0,.18,.021,h,.022,m.trim);
    for(const b of [-.27,-.09,.09,.27])frame(0,b*h,.18,w,.022,.022,m.trim);
    frame(0,-h*.54,.18,w+.22,.095,.18,m.chalk);
    frame(0,h*.52,.18,w+.25,.115,.15,m.chalk);
  }
  const surroundings=group(world), foundation=group(world), ground=group(world), classroom=group(world), upper=group(world), roof=group(world), cupola=group(world);
  box(surroundings,m.lawn,0,-.62,0,120,.6,100);
  box(foundation,m.cement,0,-.34,0,26,.63,17);
  box(foundation,m.lawn,0,-.009,0,25.7,.05,16.7);
  box(foundation,m.step,0,.012,7.55,9,.08,1.45);
  box(surroundings,m.step,0,-.26,18,5.9,.15,22);
  box(surroundings,m.chalk,0,-.19,14,3.34,.045,15.6);
  for(let i=0;i<34;i++)box(surroundings,m.cement,0,-.159,6.4+i*.57,3.34,.012,.018);
  for(const s of [-1,1]){
    box(surroundings,m.cement,s*1.73,-.16,15,.12,.08,17.5);
    box(surroundings,m.step,s*7,-.22,12.9,7.5,.05,1.45);
    box(surroundings,m.foliage3,s*8,.09,7.3,5.8,.5,.77);
  }
  for(let i=0;i<4;i++)box(ground,m.step,0,.043+i*.082,7.4-i*.225,5.34,.115,1.1-i*.14);
  function envelope(g,y,ht,hasDoor){
    const front=hasDoor?[[[-11.5,-9.15],[-8,-6.36],[-5.20,-3.46],[-2.28,-1.36],[1.36,2.28],[3.46,5.20],[6.36,8],[9.15,11.5]],[-8.55,-5.78,-2.87,2.87,5.78,8.55]]:
      [[[-11.5,-9.15],[-8,-6.36],[-5.20,-3.46],[-2.28,-1.19],[-.52,.52],[1.19,2.28],[3.46,5.20],[6.36,8],[9.15,11.5]],[-8.55,-5.78,-2.87,0,2.87,5.78,8.55]];
    for(const [a,b] of front[0])box(g,m.brick,(a+b)/2,y,6,b-a,ht,.42);
    for(const x of front[1]){
      const low=y-ht/2,high=y+ht/2;
      const wy=y+.28, wh=hasDoor?1.8:1.53, w=x===0?1.3:1.18;
      const lo=wy-wh/2,hi=wy+wh/2;
      box(g,m.brick,x,(low+lo)/2,6,w,lo-low,.42);
      box(g,m.brick,x,(high+hi)/2,6,w,high-hi,.42);
      windows(g,x,wy,6.22,0,w,wh);
    }
    for(const s of [-1,1]){
      box(g,m.brick,s*11.45,y,0,.38,ht,12);
      for(const z of [-3.85,-.9,2.05,4.5])windows(g,s*11.66,y+.25,z,s,1.12,1.58);
    }
    box(g,m.brick,0,y,-6,23,ht,.36);
    for(const z of [-6.25,6.26]){box(g,m.chalk,0,y-ht/2+.095,z,23.2,.19,.19);box(g,m.trim,0,y+ht/2-.07,z,23.4,.16,.20);}
    if(hasDoor){
      box(g,m.brick,0,y+ht/2-.26,6,2.8,.52,.42);
      for(const x of [-1.49,1.49])box(g,m.trim,x,1.6,6.28,.23,2.95,.25);
      box(g,m.trim,0,3.12,6.28,3.18,.28,.24);
    }
  }
  envelope(ground,1.82,3.31,true);
  envelope(upper,5.47,2.76,false);
  box(ground,m.wood,0,.28,0,22.4,.12,11.6);
  box(ground,m.rug,0,.356,2.95,2.12,.018,4.8);
  box(classroom,m.cement,0,3.58,0,23.4,.28,12.39);
  box(classroom,m.wood,0,3.733,0,22.8,.03,11.8);
  for(const x of [-7,-3.6,3.6,7]){
    box(classroom,m.inside,x,4.33,-.7,.11,1.22,8);
    for(const z of [-3.2,-1.7,.1,1.6])box(classroom,m.wood,x+.6,4.05,z,.85,.48,.44);
  }
  for(const s of [-1,1])for(const z of [-4.2,-.5,3.2])box(ground,m.inside,s*3.45,1.85,z,.12,3,.8);
  for(let i=0;i<12;i++){box(ground,m.step,0,.34+i*.14,-3.7-i*.18,2.3,.15,.27);}
  for(const s of [-1,1]){
    for(let i=0;i<12;i++)box(ground,m.cedar,s*1.15,.83+i*.14,-3.7-i*.18,.055,.72,.055);
    box(ground,m.cedar,s*1.15,1.82,-4.7,.09,.09,2.55,0);
  }
  box(ground,m.wood,2.5,.83,-1.55,1.6,.9,.92);
  box(ground,m.counter,2.5,1.32,-1.55,1.71,.095,1.03);
  box(ground,m.navy,2.55,1.56,-1.70,.5,.35,.055);
  box(ground,m.chalk,-2.65,.72,-.1,1.28,.58,.57);
  box(ground,m.wood,-2.65,1.0,-.30,1.31,.56,.17);
  for(const x of [-2.8,2.8]){box(ground,m.brass,x,3.1,2,.045,.86,.045);queue(ground,sphere,m.chalk,x,2.64,2,.27,.15,.27);}
  const doors=[-1,1].map(s=>{
    const g=group(ground);g.position.set(s*1.28,.32,6.11);
    box(g,m.cedar,-s*.64,.16,0,1.26,.31,.08);
    box(g,m.cedar,-s*.64,2.58,0,1.26,.20,.08);
    box(g,m.cedar,-s*1.22,1.31,0,.11,2.55,.075);
    box(g,m.cedar,-s*.08,1.31,0,.12,2.55,.075);
    box(g,m.cedar,-s*.64,1.24,0,1.21,.11,.08);
    for(const xx of [.38,.88])box(g,m.cedar,-s*xx,1.60,-.015,.054,1.85,.074);
    box(g,m.brass,-s*1.04,1.15,.085,.063,.29,.09);
    const gl=new T.MeshStandardMaterial({color:0xc8e4e5,transparent:true,opacity:.23,depthWrite:false,roughness:.18,metalness:.05});
    mats.add(gl);box(g,gl,-s*.64,1.49,-.02,1.1,1.92,.018);
    return g;
  });
  function hip(g,x,y,w,d,rise){
    const a=w/2,b=d/2,r=Math.max(.3,a-b*.70);
    const pts=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,rise,0],[r,rise,0]];
    const inds=[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4];
    const gg=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(inds.flatMap(i=>pts[i]),3));
    gg.setAttribute("uv",new T.Float32BufferAttribute(inds.flatMap(i=>[(pts[i][0]+a)/w,(pts[i][2]+b)/d]),2));gg.computeVertexNormals();geo.add(gg);
    const obj=new T.Mesh(gg,m.roof);obj.position.set(x,y,0);obj.castShadow=true;obj.receiveShadow=true;g.add(obj);
    box(g,m.trim,x,y-.05,0,w+.11,.18,d+.12);
  }
  hip(roof,0,7.02,24.3,13.3,2.7);
  const facade=new T.Shape();facade.moveTo(-4.25,0);facade.lineTo(0,2.1);facade.lineTo(4.25,0);facade.closePath();
  const gable=new T.ShapeGeometry(facade);geo.add(gable);
  const face=new T.Mesh(gable,m.chalk);face.position.set(0,7,6.35);roof.add(face);
  for(const s of [-1,1])queue(roof,unit,m.trim,s*2.11,8.03,6.45,4.82,.14,.15,0,-s*.46);
  const ring=new T.CircleGeometry(.46,24), inset=new T.CircleGeometry(.35,24);geo.add(ring);geo.add(inset);for(const [g,mat,z] of [[ring,m.trim,6.49],[inset,m.navy,6.505]]){const window=new T.Mesh(g,mat);window.position.set(0,7.76,z);roof.add(window);}
  box(cupola,m.chalk,0,9.50,0,2.26,.28,2.10);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;queue(cupola,cylinder,m.trim,Math.sin(a)*.72,10.16,Math.cos(a)*.72,.112,1.17,.112);}
  queue(cupola,cylinder,m.navy,0,10.13,0,.68,1.22,.68);
  box(cupola,m.trim,0,10.79,0,1.99,.16,1.87);
  queue(cupola,dome,m.slate,0,10.89,0,1,.81,.98);
  queue(cupola,cylinder,m.brass,0,11.76,0,.044,.33,.044);
  queue(cupola,sphere,m.brass,0,11.93,0,.08,.10,.08);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const r=seed((i+4)*87+s*39), x=s*(8.8+(i%3)*3.05+r()*1.5), z=10+(i%2)*8.3-i*.65, h=3.9+r()*2;
      queue(surroundings,cylinder,m.bark,x,h*.28,z,.22,h*.65,.24,0,s*.08);
      for(let j=0;j<7;j++){const a=j*2.1+r(), k=1.1+r()*.63;queue(surroundings,sphere,[m.foliage,m.foliage2,m.foliage3][j%3],x+Math.sin(a)*k,h*.74+r()*1.4,z+Math.cos(a)*k,k,1.05+r()*.65,k,0,0,r()>.5?0xf0efcf:0xfdfbec);}
      box(surroundings,veil,x,-.184,z,.65,.018,.68);
    }
    for(let i=0;i<5;i++){
      const x=s*2.38,z=8.8+i*3.1;
      queue(surroundings,cylinder,m.navy,x,.43,z,.047,1.2,.047);
      box(surroundings,m.brass,x,1.08,z,.205,.27,.18);
      box(surroundings,m.chalk,x,1.09,z+.098,.136,.16,.028);
    }
  }
  flush();
  world.updateMatrixWorld(true);
  let width=1,height=1, p=0, frame=0, dead=false, lastShadow=-1;
  const eye=new T.Vector3(), focus=new T.Vector3();
  function draw(){
    frame=0;if(dead)return;
    const cut=range(p,.525,.62), settle=1-range(p,.758,.86), explode=cut*settle;
    foundation.position.y=-1.05*explode;
    ground.position.y=0;
    classroom.position.y=1.85*range(p,.57,.687)*settle;
    upper.position.y=3.72*range(p,.553,.686)*settle;
    roof.position.y=6.05*range(p,.529,.671)*settle;
    cupola.position.y=6.85*range(p,.529,.674)*settle;
    const doorsOpen=range(p,.305,.405)*(1-range(p,.524,.617));
    doors[0].rotation.y=doorsOpen*1.54;doors[1].rotation.y=-doorsOpen*1.54;
    let i=stops.findIndex(s=>s[0]>=p);if(i<1)i=1;
    const [a,c,t]=stops[i-1],[b,d,u]=stops[i],f=range(p,a,b);
    eye.set(...c.map((n,j)=>lerp(n,d[j],f)));focus.set(...t.map((n,j)=>lerp(n,u[j],f)));
    if(camera.aspect<.85){
      const narrow=clamp((.85-camera.aspect)/.43);
      eye.z+=narrow*(11*(1-range(p,.22,.33))+11*range(p,.54,.61));
      camera.fov=43+narrow*13;
    }else camera.fov=43;
    camera.position.copy(eye);camera.lookAt(focus);camera.updateProjectionMatrix();
    const switchSky=range(p,.49,.61);
    haze.copy(morning).lerp(studio,switchSky);world.background.copy(haze);world.fog.color.copy(haze);
    world.fog.density=lerp(.009,.021,switchSky);
    sun.intensity=lerp(2.7,2.13,switchSky);fill.intensity=lerp(.6,1.3,switchSky);
    if(!lightweight&&(Math.abs(p-lastShadow)>.035||lastShadow<0)){renderer.shadowMap.needsUpdate=true;lastShadow=p;}
    renderer.render(world,camera);
  }
  function request(pct){p=clamp(pct);if(!frame&&!dead)frame=requestAnimationFrame(draw);}
  const resize=new ResizeObserver(()=>{
    width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
    camera.aspect=width/height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,lightweight?1:1.35,Math.sqrt(1350000/(width*height))));
    renderer.setSize(width,height,false);request(p);
  });
  resize.observe(canvas);
  function lost(event){event.preventDefault();dead=true;onLost();}
  canvas.addEventListener("webglcontextlost",lost);
  return {seek:request,dispose(){dead=true;if(frame)cancelAnimationFrame(frame);canvas.removeEventListener("webglcontextlost",lost);resize.disconnect();for(const x of geo)x.dispose();for(const x of mats)x.dispose();for(const x of textures)x.dispose();sun.shadow.map?.dispose();renderer.dispose();}};
}
