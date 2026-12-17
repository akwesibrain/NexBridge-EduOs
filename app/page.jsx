import Cinematic from "./cinematic/cinematic";
import {entrancePoster} from "./cinematic/entrance-poster";

export const metadata={
  title:"NexBridge EduOS | The campus walkthrough",
  description:"Walk through a sample school and see how EduOS connects classroom, office and families."
};

// Runs while the HTML is parsed, before the browser restores the reload position.
const resetOnReload=`(()=>{
  const timing=performance.getEntriesByType("navigation")[0];
  if(timing ? timing.type!=="reload" : performance.navigation?.type!==1)return;
  const root=document.documentElement;
  const saved=history.scrollRestoration;
  const inputs=["wheel","touchstart","pointerdown","keydown"];
  let done=false;
  root.setAttribute("data-eduos-reload","");
  if("scrollRestoration" in history)history.scrollRestoration="manual";
  if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
  function reset(){
    if(!done&&(scrollY||scrollX))window.scrollTo({top:0,left:0,behavior:"instant"});
  }
  function release(){
    if(done)return;
    done=true;
    root.removeAttribute("data-eduos-reload");
    if(saved)history.scrollRestoration=saved;
    window.removeEventListener("scroll",reset);
    inputs.forEach(type=>window.removeEventListener(type,release,true));
  }
  reset();
  window.addEventListener("scroll",reset,{passive:true});
  inputs.forEach(type=>window.addEventListener(type,release,{capture:true,passive:true}));
  window.addEventListener("pageshow",()=>requestAnimationFrame(()=>{
    reset();
    requestAnimationFrame(()=>{reset();release();});
  }),{once:true});
})();`;

// Match the opening frame even before the external image or JavaScript loads.
const firstPaint=`
  html:has(#eduos-entry-styles),html:has(#eduos-entry-styles) body{background:#122033}
  #eduos-entry-surface{position:absolute;inset:0;overflow:hidden;background:#122033 url("${entrancePoster}") center/cover no-repeat}
  #eduos-entry-surface [data-entry-photo]{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  #eduos-entry-surface:not([data-portal-mode="motion"])>[data-entry-motion]{opacity:0}
`;
export default function HomePage(){
  return <><style id="eduos-entry-styles">{firstPaint}</style><script id="eduos-reset-on-reload" dangerouslySetInnerHTML={{__html:resetOnReload}}/><Cinematic/></>;
}