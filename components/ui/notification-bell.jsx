"use client";

// Adapted from the EasyUI NotificationBell (MIT); see notification-bell.LICENSE.
import {useCallback,useEffect,useId,useRef,useState} from "react";
import {motion,AnimatePresence,useAnimationControls,useIsPresent,useReducedMotion} from "framer-motion";
import {Bell,CheckCheck,X} from "lucide-react";
import S from "./notification-bell.module.css";

const spring={type:"spring",stiffness:380,damping:30,mass:0.5};
const shake=[0,-12,10,-8,6,-2,0];

function Panel({id,notifications,unread,onMarkAsRead,onMarkAllAsRead,onClose,reduced,footer}){
  const present=useIsPresent();
  return <motion.section id={id} role="region" aria-label="Notifications" className={S.panel} initial={reduced?false:{opacity:0,y:8,scale:.95}} animate={{opacity:1,y:0,scale:1}} exit={reduced?{opacity:0}:{opacity:0,y:8,scale:.95}} transition={reduced?{duration:0}:spring} inert={!present} aria-hidden={!present}>
    <div className={S.header}>
      <div><strong>Notifications</strong><small>{unread?unread+" unread":"You’re caught up"}</small></div>
      {onMarkAllAsRead&&<button className={S.readAll} type="button" aria-disabled={!unread} onClick={()=>{if(unread)onMarkAllAsRead();}}><CheckCheck size={15} aria-hidden="true"/>Read all</button>}
      <button type="button" className={S.close} aria-label="Close notifications" onClick={onClose}><X size={17} aria-hidden="true"/></button>
    </div>
    {notifications.length?<ul className={S.list}>{notifications.map(item=><li key={item.id} className={S.item} data-unread={!item.read}>
      <span className={S.dot} aria-hidden="true"/>
      <div className={S.text}>
        {item.action?<button type="button" className={S.message} onClick={item.action}>{item.message}</button>:<p>{item.message}</p>}
        <small>{typeof item.timestamp==="string"?item.timestamp:item.timestamp.toLocaleDateString()}</small>
      </div>
      <button className={S.itemRead} type="button" aria-disabled={item.read} onClick={()=>{if(!item.read)onMarkAsRead(item.id);}} aria-label={(item.read?"Read: ":"Mark as read: ")+item.message} title={item.read?"Read":"Mark as read"}><CheckCheck size={16} aria-hidden="true"/></button>
    </li>)}</ul>:<div className={S.empty}><Bell size={22} aria-hidden="true"/>No notifications right now.</div>}
    {footer&&<div className={S.footer}>{footer}</div>}
  </motion.section>;
}

export function NotificationBell({notifications,onMarkAsRead,onMarkAllAsRead,isOpen,onOpenChange,showCount=true,className,triggerRef,footer}){
  const [internalOpen,setInternalOpen]=useState(false);
  const panelOpen=isOpen??internalOpen;
  const rootRef=useRef(null), internalTrigger=useRef(null), button=triggerRef??internalTrigger;
  const id=useId(), controls=useAnimationControls(), reduced=useReducedMotion();
  const unreadIds=notifications.filter(item=>!item.read).map(item=>item.id);
  const unread=unreadIds.length, unreadKey=JSON.stringify(unreadIds);
  const prevUnread=useRef(new Set(unreadIds));
  const setPanelOpen=useCallback(open=>{if(isOpen===undefined)setInternalOpen(open);onOpenChange?.(open);},[isOpen,onOpenChange]);
  useEffect(()=>{
    const ids=JSON.parse(unreadKey);
    const hadArrival=ids.some(id=>!prevUnread.current.has(id));
    prevUnread.current=new Set(ids);
    if(hadArrival&&!reduced)controls.start({rotate:shake,transition:{duration:.5,ease:"easeInOut"}});
  },[unreadKey,reduced,controls]);
  const dismiss=useCallback(()=>{setPanelOpen(false);button.current?.focus();},[button,setPanelOpen]);
  useEffect(()=>{
    if(!panelOpen)return;
    function outside(e){if(!rootRef.current?.contains(e.target))setPanelOpen(false);}
    function keyboard(e){if(e.key==="Escape"){e.preventDefault();dismiss();}}
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",keyboard);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",keyboard);};
  },[panelOpen,setPanelOpen,dismiss]);
  return <div ref={rootRef} className={[S.root,className].filter(Boolean).join(" ")}>
    <motion.button ref={button} type="button" className={S.trigger} data-notification-bell="" onClick={()=>setPanelOpen(!panelOpen)} aria-expanded={panelOpen} aria-controls={panelOpen?id:undefined} aria-label={"Notifications"+(unread?", "+unread+" unread":"")} animate={controls} whileTap={reduced?undefined:{scale:.96}}>
      <Bell size={20} aria-hidden="true"/>
      <AnimatePresence initial={false}>{unread>0&&<motion.span key={showCount?unread:"dot"} data-notification-count="" aria-hidden="true" className={showCount?S.badge:S.badge+" "+S.badgeDot} initial={reduced?false:{scale:.6,opacity:0}} animate={{scale:1,opacity:1}} exit={reduced?{opacity:0}:{scale:.6,opacity:0}} transition={reduced?{duration:0}:spring}>{showCount?(unread>99?"99+":unread):null}</motion.span>}</AnimatePresence>
    </motion.button>
    <AnimatePresence initial={false}>{panelOpen&&<Panel id={id} notifications={notifications} unread={unread} onMarkAsRead={onMarkAsRead} onMarkAllAsRead={onMarkAllAsRead} onClose={dismiss} reduced={reduced} footer={footer}/>}</AnimatePresence>
  </div>;
}
