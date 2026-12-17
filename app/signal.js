import { Scene, PerspectiveCamera, WebGLRenderer, BoxGeometry, MeshBasicMaterial, Mesh, TorusGeometry, BufferGeometry, Vector3, Line, LineBasicMaterial } from "three";
export function createSignal(clip){
 const canvas=clip.querySelector("canvas");
 let renderer;
 try{renderer=new WebGLRenderer({canvas,alpha:true,antialias:true});}catch{return null;}
 const scene=new Scene(), camera=new PerspectiveCamera(36,1,.1,50);
 camera.position.set(0,0,6.9);
 const model=new Mesh(new BoxGeometry(.84,.54,.16),new MeshBasicMaterial({color:0xacc6ff,wireframe:true}));
 const nodes=[-1.65,1.65].map(x=>{
  const node=new Mesh(new TorusGeometry(.30,.02,7,32),new MeshBasicMaterial({color:0xa7c0ff,transparent:true,opacity:.45}));
  node.position.x=x;
  return node;
 });
 const route=new Line(new BufferGeometry().setFromPoints([new Vector3(-1.65,0,0),new Vector3(1.65,0,0)]),new LineBasicMaterial({color:0x6a91f5,transparent:true,opacity:.52}));
 scene.add(route,...nodes,model);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
 let x=0,p=0;
 const draw=(a=x,b=p)=>{
  x=a;p=b;model.position.x=(x-.5)*3.3;model.position.y=Math.sin(x*Math.PI)*.26;
  model.rotation.set(.24+.38*x,.3+x*Math.PI,.12);
  const arrival=Math.max(0,(p-.8)/.2);
  nodes[0].material.opacity=.7-.44*x;
  nodes[1].material.opacity=.26+.53*x;
  nodes[1].scale.setScalar(1+arrival*.25);
  model.material.color.setHex(p>=.80?0xf0f6ff:0xacc6ff);
  renderer.render(scene,camera);
 };
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();}};
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 return {draw,dispose(){ro.disconnect();for(const obj of [model,...nodes,route]){obj.geometry.dispose();obj.material.dispose();}renderer.dispose();}};
}
