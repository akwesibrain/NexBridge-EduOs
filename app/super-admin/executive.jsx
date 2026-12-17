import {markets,metrics} from "./fixtures";
import "./executive.css";
const attention=[
 ["Roster import","Koru Coast Academy","High priority","high"],
 ["Notification queue","EduOS Operations","Monitoring","watch"],
 ["Upcoming renewal","Bayside Learning Centre","Billing","info"],
];
export default function Executive({open,Icon,Growth,Adoption,Panel}){
 const total=markets.reduce((sum,row)=>sum+row[2],0);
 return <div className="exec-overview">
 <section className="exec-metrics" aria-label="Platform headline metrics">{metrics.map(([key,label,value])=><button key={label} type="button" onClick={()=>open(key)}><span className="exec-kpi-icon"><Icon name={key} size={22}/></span><span><small>{label}</small><strong>{value}</strong></span></button>)}</section>
 <div className="exec-grid">
  <div className="exec-column"><Growth initial="Institutions"/>
   <Panel title="Market coverage" caption="Active institutions by country" className="exec-markets">
    <div className="exec-market-tally"><span><small>ACTIVE MARKETS</small><strong>4</strong></span><span><small>INSTITUTIONS</small><strong>{total}</strong></span></div>
    <div className="exec-market-list">{markets.map(([name,,count])=><button type="button" key={name} onClick={()=>open("Institutions",name)}><span>{name}</span><span className="exec-market-rail" aria-hidden="true"><i style={{width:(count/total*100)+"%"}}/></span><b aria-label={count+" institutions"}>{count}</b></button>)}</div>
   </Panel>
  </div>
  <div className="exec-column">
   <Panel title="Needs attention" caption="Open the queue for details and next steps" className="exec-attention">
   {attention.map(([title,subject,status,tone],i)=><button key={title} type="button" onClick={()=>open("Review queue",["SUP-024","OPS-008","BIL-011"][i])}><i data-tone={tone}/><span><b>{title}</b><small>{subject}</small></span><small className="exec-case-status">{status}</small><Icon name="chevron" size={15}/></button>)}
   <button className="exec-queue-link" type="button" onClick={()=>open("Review queue")}>Open the review queue <Icon name="chevron" size={14}/></button>
   </Panel>
   <Adoption open={open}/>
  </div>
 </div>
 </div>;
}
