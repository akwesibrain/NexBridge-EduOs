"use client";
import {useId} from "react";
import {gate} from "./portal-projection";
import S from "./cinematic.module.css";

const exterior="/assets/eduos-campus-exterior.jpg";
const lobby="/assets/eduos-campus-reception.jpg";
const upper="/assets/eduos-campus-upper-stairs.jpg";
const leaves=gate.leaves.flatMap((leaf,side)=>Array.from({length:gate.slices},(_,i)=>{
  const a=leaf.hinge+(leaf.inner-leaf.hinge)*i/gate.slices, b=leaf.hinge+(leaf.inner-leaf.hinge)*(i+1)/gate.slices;
  return {i:side*gate.slices+i,x:Math.min(a,b),w:Math.abs(b-a)+.075};
}));

export default function PhotoSequence(){
  const id=useId(),ref=name=>id+"-"+name,url=name=>"url(#"+ref(name)+")";
  return <>

    <div id="eduos-entry-surface" className={S.film} data-portal-mode="still" aria-hidden="true">
      <img src={exterior} data-entry-photo="" width="1440" height="810" alt="" fetchPriority="high" decoding="async"/>
      <div className={S.lobbyFrame} data-entry-motion=""><img src={lobby} className={S.lobbyImage} width="1440" height="810" alt="" decoding="async" data-photo-reception=""/><img src={upper} className={S.upperPlate} width="1280" height="720" alt="" decoding="async" fetchPriority="low" data-photo-upper=""/><canvas className={S.stairCanvas} data-stair-canvas="" data-active="false"/><span className={S.turnPost} aria-hidden="true"/></div>
      <svg data-entry-motion="" className={S.portalPlane} viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" data-photo-exterior="">
        <defs>
          <image id={ref("campus")} href={exterior} width="1672" height="941"/>
          <mask id={ref("aperture")} maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941">
            <rect width="1672" height="941" fill="white"/>
            <rect x={gate.x} y={gate.y} width={gate.width} height={gate.height} fill="black"/>
          </mask>
          {leaves.map(slice=><clipPath key={slice.i} id={ref("door-"+slice.i)}><rect x={slice.x} y={gate.y} width={slice.w} height={gate.height}/></clipPath>)}
          <linearGradient id={ref("left-feather")}><stop offset=".44" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient>
          <linearGradient id={ref("right-feather")}><stop offset="0" stopColor="#000"/><stop offset=".56" stopColor="#fff"/></linearGradient>
          <mask id={ref("left-tree")} maskUnits="userSpaceOnUse" x="0" y="165" width="510" height="670"><path d="M0 171H168L307 305L491 515L358 823H0Z" fill={url("left-feather")}/></mask>
          <mask id={ref("right-tree")} maskUnits="userSpaceOnUse" x="1160" y="225" width="512" height="640"><path d="M1672 235H1507L1370 365L1178 537L1325 817H1672Z" fill={url("right-feather")}/></mask>
        </defs>
        <g data-portal-plane="">
          <g data-portal-facade="">
            <g mask={url("aperture")}><use href={"#"+ref("campus")}/></g>
            <g data-portal-foreground="" opacity="0" mask={url("left-tree")}><use href={"#"+ref("campus")}/></g>
            <g data-portal-foreground="" opacity="0" mask={url("right-tree")}><use href={"#"+ref("campus")}/></g>
          </g>
          {leaves.map(slice=><g key={slice.i} data-portal-slice={slice.i} clipPath={url("door-"+slice.i)}><use href={"#"+ref("campus")}/></g>)}
        </g>
      </svg>
    </div>
  </>;
}
