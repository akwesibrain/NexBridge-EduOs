export const metadata={
  title:"NexBridge EduOS",
  robots:{index:false,follow:true}
};

// The local production build is a static export. Keep old preview links
// working without retaining a second copy of the landing page.
export default function CinematicBookmark(){
  return <>
    <link rel="canonical" href="/"/>
    <style>{'html,body{background:#122033;color:#f7eee1}'}</style>
    <script dangerouslySetInnerHTML={{__html:'location.replace("/"+location.search+location.hash);'}}/>
    <noscript><meta httpEquiv="refresh" content="0;url=/"/></noscript>
    <main style={{padding:24}}><a href="/" style={{color:"inherit"}}>Open the NexBridge EduOS homepage</a></main>
  </>;
}