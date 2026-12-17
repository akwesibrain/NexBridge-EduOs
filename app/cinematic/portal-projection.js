// The photographed facade, door leaves and foliage are projected at different
// distances from a translating pinhole camera. The lobby only appears through
// the real aperture; no photo dissolve is used in the door passage.
const AX=835.5, AY=470.5, FY=1100, FACADE=1;
const LEAVES=[{hinge:766,inner:836,sign:1},{hinge:905,inner:836,sign:-1}];
const SLICES=10;
const clamp=t=>Math.min(1,Math.max(0,t));
const curve=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t);};
const matrix=(kx,ky,tx,ty)=>"matrix("+kx.toFixed(5)+" 0 0 "+ky.toFixed(5)+" "+tx.toFixed(3)+" "+ty.toFixed(3)+")";
export const gate={x:766,y:547,width:139,height:142,leaves:LEAVES,slices:SLICES};

export function cameraAt(progress){
  const p=clamp(progress);
  // Progress in log projection space keeps the approach from speeding up at the threshold.
  const projective=Math.pow(14.5,curve(p,.142,.452));
  const z=1-1/projective+.060*curve(p,.432,.492);
  const pitchY=AY+(618-AY)*curve(p,.207,.465);
  const angle=1.492*curve(p,.304,.436);
  const scale=1/(FACADE-z);
  const x=x=>AX+(x-AX)*scale;
  const y=y=>AY+(y-pitchY)*scale;
  const facadeExited=x(gate.x)<=0&&x(gate.x+gate.width)>=1672&&y(gate.y)<=0&&y(gate.y+gate.height)>=941;
  const tip=leaf=>{
    const width=Math.abs(leaf.inner-leaf.hinge), offset=(leaf.hinge-AX)+leaf.sign*width*Math.cos(angle);
    return AX+offset/(FACADE-z+width*Math.sin(angle)/FY);
  };
  const crossed=facadeExited&&tip(LEAVES[0])<0&&tip(LEAVES[1])>1672;
  return {p,z,pitchY,angle,scale,x,y,facadeExited,crossed};
}

export function createPortalProjection(stage){
  const film=stage.querySelector("#eduos-entry-surface");
  const still=stage.querySelector("[data-entry-photo]");
  const facade=stage.querySelector("[data-portal-facade]");
  const plane=stage.querySelector("[data-portal-plane]");
  const trees=[...stage.querySelectorAll("[data-portal-foreground]")];
  const leafSlices=[...stage.querySelectorAll("[data-portal-slice]")];
  if(!facade||!plane||leafSlices.length!==LEAVES.length*SLICES)return ()=>{};
  return progress=>{
    // At Arrival, leave the original photograph visible; don't swap to
    // the masked facade or expose the lobby during loading or hydration.
    if(film&&still){
      const moving=progress>.142&&still.complete&&still.naturalWidth>0;
      film.dataset.portalMode=moving?"motion":"still";
      if(!moving){
        stage.dataset.portalPhase="arrival";
        stage.dataset.dollyZ="0.0000";
        return;
      }
    }
    const {p,z,pitchY,angle,scale,facadeExited,crossed}=cameraAt(progress);
    plane.setAttribute("visibility",crossed?"hidden":"visible");
    stage.dataset.portalPhase=crossed?"inside":angle>.01?"opening":z>.004?"approach":"arrival";
    stage.dataset.dollyZ=z.toFixed(4);
    if(crossed)return;
    facade.setAttribute("visibility",facadeExited?"hidden":"visible");
    if(!facadeExited){
      facade.setAttribute("transform",matrix(scale,scale,AX-scale*AX,AY-scale*pitchY));
      const nearScale=.66/Math.max(.18,.66-z);
      const nearStrength=curve(p,.143,.226)*(1-curve(p,.265,.338));
      trees.forEach((tree,i)=>{
        const extra=1+Math.min(.38,Math.max(0,nearScale/scale-1))*nearStrength;
        tree.setAttribute("opacity",(.76*nearStrength).toFixed(3));
        tree.setAttribute("transform",matrix(extra,extra,AX-extra*AX+(i?1:-1)*12*nearStrength,AY-extra*AY+8*nearStrength));
      });
    }
    const cs=Math.cos(angle), sn=Math.sin(angle);
    for(let i=0;i<leafSlices.length;i++){
      const item=leafSlices[i],leaf=LEAVES[Math.floor(i/SLICES)],j=i%SLICES, width=Math.abs(leaf.inner-leaf.hinge);
      // As each leaf swings away, the hinge stays fixed and the far edge
      // recedes behind the facade. Each thin strip carries the original pixels.
      function project(u){
        const sourceX=leaf.hinge+(leaf.inner-leaf.hinge)*u;
        const distance=(FACADE-z)+u*width*sn/FY;
        return {sourceX,screenX:AX+((leaf.hinge-AX)+leaf.sign*u*width*cs)/distance,distance};
      }
      const a=project(j/SLICES),b=project((j+1)/SLICES);
      const kx=Math.max(.0004,(b.screenX-a.screenX)/(b.sourceX-a.sourceX));
      const ky=2/(a.distance+b.distance);
      const topA=AY+(gate.y-pitchY)/a.distance,topB=AY+(gate.y-pitchY)/b.distance;
      const shear=(topB-topA)/(b.sourceX-a.sourceX);
      const tx=a.screenX-kx*a.sourceX,ty=topA-shear*a.sourceX-ky*gate.y;
      item.setAttribute("transform","matrix("+kx.toFixed(5)+" "+shear.toFixed(5)+" 0 "+ky.toFixed(5)+" "+tx.toFixed(3)+" "+ty.toFixed(3)+")");
    }
  };
}
