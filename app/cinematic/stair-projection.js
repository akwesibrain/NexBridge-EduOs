// Camera projection of the existing reception photograph. This uses the
// original pixels (not rendered materials) on a calibrated depth surface.
import * as THREE from "three";

const W=1440,H=810,F=920,CX=720,CY=405;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(n,a,b)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t);};

export function stairCameraAt(p){
  const advance=smooth(p,.466,.674), lead=smooth(p,.478,.550);
  const rise=smooth(p,.553,.675), turn=smooth(p,.667,.763);
  const exit=smooth(p,.752,.873), upperRise=smooth(p,.766,.866);
  const seam=1-smooth(p,.704,.746);
  const post=smooth(p,.693,.709)*(1-smooth(p,.741,.758));
  return {
    x:-2.01*lead+.32*turn,y:1.74*rise,z:9.73*advance,
    yaw:-.18*lead*(1-smooth(p,.512,.552))+.50*turn,pitch:0,
    upper:{x:-.22*(1-turn),y:1.47*upperRise,z:4.8*exit,yaw:-.56*(1-turn),pitch:0},
    heading:turn*Math.PI/2, height:1.74*rise+1.47*upperRise,
    seam,post,phase:p<.667?"first-flight":p<.763?"right-turn":p<.865?"second-flight":"top-landing",
  };
}

// Linear inverse depth is an exact plane. Unlike a fitted depth mesh, its
// perspective transform cannot bow a stair nosing or kink a door frame.
const planes={
  lower:{top:320,bottom:533,far:12.2,near:10.9},
  upper:{top:330,bottom:810,far:7.1,near:7.1},
};

export function platePoint(flight,x,y){
  const {top,bottom,far,near}=planes[flight];
  const slope=(1/near-1/far)/(bottom-top);
  const depth=1/(1/far+slope*(y-top));
  return [(x-CX)*depth/F,(CY-y)*depth/F,-depth];
}

function makePlate(image,flight){
  const scene=new THREE.Scene();
  // Extend the same plane outside the photo so there is no unprojected
  // rectangle showing through at the edges during the turn.
  const points=[[-680,-154],[2120,-154],[-680,1360],[2120,1360]]
    .flatMap(([x,y])=>platePoint(flight,x,y));
  const faces=[0,2,1,2,3,1];
  const texture=new THREE.Texture(image);
  texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(points,3));geometry.setIndex(faces);
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{photo:{value:texture}},
    vertexShader:`varying vec3 sourcePoint;
      void main(){sourcePoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 sourcePoint;uniform sampler2D photo;
      void main(){vec2 uv=vec2(.5)+sourcePoint.xy*(920./-sourcePoint.z)/vec2(1440.,810.);
        gl_FragColor=texture2D(photo,uv);
      }`
  });
  scene.add(new THREE.Mesh(geometry,material));
  return {scene,texture,dispose(){texture.dispose();material.dispose();geometry.dispose();}};
}

export function mountStairProjection(stage){
  const image=stage.querySelector("[data-photo-reception]"), upperImage=stage.querySelector("[data-photo-upper]");
  const canvas=stage.querySelector("[data-stair-canvas]");
  if(!image||!upperImage||!canvas)return null;
  const context=canvas.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power"});
  if(!context)return null;
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:false});
  renderer.autoClear=false;
  const camera=new THREE.PerspectiveCamera(46,1,.32,190);
  const lower=makePlate(image,"lower"),upper=makePlate(upperImage,"upper");
  let alive=true,ready=false,upperReady=false,p=0,last=-1,width=0,height=0;
  function hide(){canvas.dataset.active="false";last=-1;}
  function picture(plate,pose,left,right){
    if(right<=left)return;
    renderer.setScissor(left,0,right-left,height);
    camera.position.set(pose.x,pose.y,-pose.z);
    camera.rotation.set(pose.pitch,-pose.yaw,0,"YXZ");
    renderer.render(plate.scene,camera);
  }
  function render(progress){
    p=progress;
    const c=stairCameraAt(p),edge=upperReady?c.seam:1;
    stage.dataset.stairZ=c.z.toFixed(4);stage.dataset.stairRise=c.y.toFixed(4);
    stage.dataset.stairHeight=c.height.toFixed(4);stage.dataset.stairHeading=(c.heading*180/Math.PI).toFixed(2);
    stage.dataset.stairBeat=c.phase;stage.dataset.upperStairZ=c.upper.z.toFixed(4);
    stage.dataset.upperStairReady=String(upperReady);
    stage.style.setProperty("--turn-edge",(edge*100).toFixed(3)+"%");
    stage.style.setProperty("--turn-post",upperReady?c.post.toFixed(4):"0");
    if(!alive||!ready||!width||!height||p<=.466||p>=.989){hide();return;}
    if(last===p)return;
    renderer.setScissorTest(false);renderer.clear();
    renderer.setScissorTest(true);
    const split=Math.round(width*edge);
    picture(lower,c,0,split);picture(upper,c.upper,split,width);
    renderer.setScissorTest(false);
    canvas.dataset.active="true";last=p;
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||(w===width&&h===height))return;
    width=w;height=h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,w>700?1.35:1.15,Math.sqrt(1600000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=2*Math.atan(Math.min(H/2,W/2/camera.aspect)/F)*180/Math.PI;
    camera.updateProjectionMatrix();
    last=-1;render(p);
  }
  function loadLower(){
    if(!alive||!image.naturalWidth)return;
    lower.texture.needsUpdate=true;ready=true;last=-1;render(p);
  }
  function loadUpper(){
    if(!alive||!upperImage.naturalWidth)return;
    upper.texture.needsUpdate=true;upperReady=true;last=-1;render(p);
  }
  function lost(){ready=false;upperReady=false;hide();}
  function restored(){loadLower();loadUpper();}
  image.addEventListener("load",loadLower);
  upperImage.addEventListener("load",loadUpper);
  canvas.addEventListener("webglcontextlost",lost);
  canvas.addEventListener("webglcontextrestored",restored);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  if(image.complete)loadLower();if(upperImage.complete)loadUpper();
  return {render,dispose(){
    alive=false;hide();observer.disconnect();
    image.removeEventListener("load",loadLower);upperImage.removeEventListener("load",loadUpper);
    canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);
    lower.dispose();upper.dispose();renderer.dispose();
  }};
}
