"use client";

// Adapted from EasyUI ExpandableDataRow (MIT); see expandable-data-row.LICENSE.
import {useId,useState} from "react";
import {motion,AnimatePresence,useIsPresent,useReducedMotion} from "framer-motion";
import {ChevronRight,ArrowUpRight,CreditCard,Copy,Check} from "lucide-react";
import S from "./expandable-data-row.module.css";

const springGentle={type:"spring",stiffness:170,damping:26,mass:0.9};
const springSnappy={type:"spring",stiffness:380,damping:30,mass:0.5};
const defaultItems=[
  {
    id: 'usr_01',
    user: {
      name: 'Sarah Connor',
      email: 'sarah.c@cyberdyne.io',
      role: 'Lead Architect',
    },
    status: 'active',
    revenue: '$4,280',
    date: 'Oct 24, 2026',
    metadata: {
      plan: 'Enterprise Plus',
      sessions: 482,
      lastActive: '12m ago',
      billingMethod: 'Visa •••• 8841',
      location: 'San Francisco, CA',
    },
    recentActivity: [
      { action: 'Upgraded team seat quota to 50 members', timestamp: '2 hours ago' },
      { action: 'Generated production API key for US-East cluster', timestamp: 'Yesterday' },
      { action: 'Completed SAML SSO authentication setup', timestamp: '3 days ago' },
    ],
  },
  {
    id: 'usr_02',
    user: {
      name: 'Marcus Vance',
      email: 'marcus@hyperion.tech',
      role: 'VP Engineering',
    },
    status: 'pending',
    revenue: '$1,950',
    date: 'Oct 22, 2026',
    metadata: {
      plan: 'Growth Pro',
      sessions: 124,
      lastActive: '2h ago',
      billingMethod: 'Mastercard •••• 1092',
      location: 'London, UK',
    },
    recentActivity: [
      { action: 'Requested custom SOC2 compliance report', timestamp: '4 hours ago' },
      { action: 'Added 4 new engineers to developer workspace', timestamp: '2 days ago' },
    ],
  },
  {
    id: 'usr_03',
    user: {
      name: 'Elena Rostova',
      email: 'elena@solaris.design',
      role: 'Principal Designer',
    },
    status: 'active',
    revenue: '$3,400',
    date: 'Oct 19, 2026',
    metadata: {
      plan: 'Design Scale',
      sessions: 890,
      lastActive: 'Just now',
      billingMethod: 'Apple Pay',
      location: 'Berlin, DE',
    },
    recentActivity: [
      { action: 'Exported component token dictionary (JSON)', timestamp: '10m ago' },
      { action: 'Created 8 new shared motion templates', timestamp: 'Yesterday' },
    ],
  },
  {
    id: 'usr_04',
    user: {
      name: 'Alex Chen',
      email: 'alex@quantum-ops.co',
      role: 'DevOps Lead',
    },
    status: 'paused',
    revenue: '$850',
    date: 'Oct 14, 2026',
    metadata: {
      plan: 'Starter Team',
      sessions: 42,
      lastActive: '5d ago',
      billingMethod: 'Invoice (Net-30)',
      location: 'Toronto, CA',
    },
    recentActivity: [
      { action: 'Paused subscription renewal pending budget review', timestamp: '5 days ago' },
    ],
  },
];
const defaultColumns=[
  {id:"status",label:"Status",value:item=>item.statusLabel||item.status},
  {id:"revenue",label:"Revenue",value:item=>item.revenue},
  {id:"date",label:"Date added",value:item=>item.date},
];
const accountFields=[["plan","Plan tier"],["location","Location"],["sessions","Sessions"],["billingMethod","Payment method"],["lastActive","Last active"]];

function Details({item,reduced,onRowAction}){
  const present=useIsPresent();
  const [copyState,setCopyState]=useState("");
  const meta=item.metadataEntries||accountFields.flatMap(([key,label])=>item.metadata?.[key]==null?[]:[{label,value:item.metadata[key]}]);
  const actions=item.actions??[
    ...(item.user.email?[{id:"copy-email",label:"Copy email",icon:Copy}]:[]),
    ...(onRowAction?[{id:"manage-billing",label:"Manage billing",icon:CreditCard},{id:"view-profile",label:"User profile",icon:ArrowUpRight}]:[]),
  ];
  async function run(action){
    if(action.id!=="copy-email"){onRowAction?.(action.id,item);return;}
    try{await navigator.clipboard.writeText(item.user.email);setCopyState("Email copied");}
    catch{setCopyState("Couldn’t copy email");}
  }
  return <motion.div data-row-details={item.id} initial={reduced?false:{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={reduced?{opacity:0}:{height:0,opacity:0}} transition={reduced?{duration:0}:springGentle} className={S.detailMotion} inert={!present} aria-hidden={!present}>
    <div className={S.details}>
      <div><h3>{item.metadataTitle||"Account information"}</h3><dl>{meta.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{!meta.length&&<p>No additional information.</p>}</div>
      <div><h3>{item.activityTitle||"Recent activity"}</h3>{item.recentActivity?.length?<ul>{item.recentActivity.map(({action,timestamp},i)=><li key={i}><strong>{action}</strong><small>{timestamp}</small></li>)}</ul>:<p>No activity recorded.</p>}</div>
      <div><h3>Quick actions</h3>{actions.length?<div className={S.actions}>{actions.map(action=>{const Icon=action.id==="copy-email"&&copyState==="Email copied"?Check:action.icon||ArrowUpRight;return action.href?<a key={action.id} href={action.href}>{action.label}<Icon size={14} aria-hidden="true"/></a>:<button key={action.id} type="button" onClick={()=>run(action)}>{action.label}<Icon size={14} aria-hidden="true"/></button>;})}</div>:<p>No actions available.</p>}<p className={S.reference}>Ref: {item.id}</p>{copyState&&<small role="status">{copyState}</small>}</div>
    </div>
  </motion.div>;
}

export function ExpandableDataRow({items=defaultItems,allowMultiple=false,defaultExpandedIds=["usr_01"],isLoading=false,onRowAction,className,columns=defaultColumns,nameLabel="User & account",label="Account records"}){
  const [expandedIds,setExpandedIds]=useState(()=>allowMultiple?defaultExpandedIds:defaultExpandedIds.slice(0,1));
  const reduced=useReducedMotion(), prefix=useId();
  function toggleRow(id){
    setExpandedIds(previous=>previous.includes(id)?previous.filter(value=>value!==id):allowMultiple?[...previous,id]:[id]);
  }
  const root=[S.root,className].filter(Boolean).join(" ");
  if(isLoading)return <div className={root} role="status" aria-label="Loading records" aria-busy="true">{[1,2,3].map(i=><div key={i} className={S.skeleton} aria-hidden="true"/>)}</div>;
  if(!items.length)return <p className={root}>No matching records.</p>;
  return <div role="table" aria-label={label} className={root} style={{"--row-cols":columns.length}}>
    <div role="row" className={S.head}><div role="columnheader">{nameLabel}</div>{columns.map(col=><div role="columnheader" key={col.id}>{col.label}</div>)}<div role="columnheader">Details</div></div>
    {items.map(item=>{
      const open=expandedIds.includes(item.id), detailId=prefix+"-"+item.id;
      return <div role="rowgroup" key={item.id} className={S.item}>
        <div role="row" className={S.summary} data-expandable-row={item.id}>
          <div role="rowheader" className={S.identity}><span aria-hidden="true" className={S.avatar}>{item.user.name.slice(0,2).toUpperCase()}</span><div><strong>{item.user.name}</strong><small>{item.user.email||item.user.role}</small></div></div>
          {columns.map(col=><div role="cell" key={col.id} className={S.summaryCell}><span className={S.mobileLabel}>{col.label}</span>{col.id==="status"?<span className={S.badge} data-status={item.status}>{col.value(item)}</span>:<span>{col.value(item)}</span>}</div>)}
          <div role="cell" className={S.toggleCell}><button type="button" onClick={()=>toggleRow(item.id)} aria-expanded={open} aria-controls={detailId} aria-label={"Details for "+item.user.name}><span>{open?"Hide":"View"}</span><motion.span initial={false} animate={{rotate:open?90:0}} transition={reduced?{duration:0}:springSnappy}><ChevronRight size={15} aria-hidden="true"/></motion.span></button></div>
        </div>
        <div role="row" id={detailId} className={S.detailRow} aria-hidden={!open}><div role="cell" aria-colspan={columns.length+2}><AnimatePresence initial={false}>{open&&<Details key={detailId} item={item} onRowAction={onRowAction} reduced={reduced}/>}</AnimatePresence></div></div>
      </div>;
    })}
  </div>;
}
