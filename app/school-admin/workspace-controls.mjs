export const demonstrationPassword="EduOS-Demo-Only!";
export const permissionAreas=["Admissions","Academics","Attendance","Finance","Payroll","Reports"];
export const configurableRoles=["School administrator","Teacher","Admissions officer","Finance officer","Gate staff","Transport staff"];
export function workspaceDefaults(){return {
 account:{displayName:"School Administrator",language:"English",timezone:"Africa/Accra",inApp:true,digest:false,density:"Compact",mfaPreview:false,lastPasswordChange:null},
 sessions:[{id:"current",name:"Current browser",current:true},{id:"tablet",name:"Sample office tablet",current:false}],
 campuses:["Accra"],terms:[{name:"Term 1",start:"2026-09-08",end:"2026-12-18"}],
 permissionRules:{Teacher:["Academics","Attendance"],"Admissions officer":["Admissions"],"Finance officer":["Finance","Payroll","Reports"],"Gate staff":[],"Transport staff":[]},
 attendanceCorrections:[],attendanceDay:"2026-12-16",admissionChecks:{},
 timetable:[{group:"Primary 5B",subject:"Mathematics",day:"Monday",time:"08:30"}],
 assessments:[{name:"Mathematics practice",day:"2026-12-16",group:"Primary 5B"}],
 receipts:[],expenses:[{id:"EXP-01",label:"Sample classroom supplies",amount:32000,category:"Supplies"}],
 staff:[{id:"STAFF-01",name:"Sample Teacher 01",role:"Teacher",gross:520000,deductions:60000},{id:"STAFF-02",name:"Sample Teacher 02",role:"Teacher",gross:470000,deductions:55000},{id:"STAFF-03",name:"Sample Office Staff 03",role:"School office",gross:390000,deductions:45000}],
 invites:[], archivedNotices:[],
};}
export function normalizeState(s){return {...s,workspace:s.workspace||workspaceDefaults()};}
const must=(value,msg)=>{if(!value)throw Error(msg);};
const label=(value,max=75)=>{const text=String(value??"").trim();must(text&&text.length<=max,"Use a short fictional reference.");return text;};
const each=(rows,id)=>{const row=rows.find(r=>r.id===id);must(row,"Record does not exist in this preview.");return row;};
const date=value=>{must(typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value,"Choose a valid date.");return value;};
const clock=value=>{must(typeof value==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value),"Choose a valid time.");return value;};
const money=value=>{const v=String(value??"");must(/^\d{1,6}(\.\d{1,2})?$/.test(v),"Enter an amount with up to two decimals.");const n=Math.round(Number(v)*100);must(n>0,"Amount must be positive.");return n;};
export function extendWorkspace(state,action,p,now){
 const w=state.workspace;
 const when=new Date(now).toISOString();
 switch(action){
 case "accountProfile":
  must(["English","French"].includes(p.language)&&["Africa/Accra","UTC"].includes(p.timezone),"Choose a supported language and timezone.");
  w.account={...w.account,displayName:label(p.name),language:p.language,timezone:p.timezone};return "Preview account preferences saved. The interface remains in English.";
 case "changeDemoPassword":
  must(p.current===demonstrationPassword,"Use the sample current password shown on this screen, not a real one.");
  must(p.next!==p.current&&typeof p.next==="string"&&p.next.length>=12&&p.next.length<=64,"Use a different demo password of 12–64 characters.");
  must(p.next===p.confirm,"The two new demo passwords do not match.");
  w.account.lastPasswordChange=when;return "Password form validated. No password was stored or changed.";
 case "accountNotifications":
  w.account={...w.account,inApp:p.inApp===true,digest:p.digest===true};return "Preview notification preferences saved. No emails are sent.";
 case "accountPreferences":
  must(["Compact","Comfortable"].includes(p.density),"Choose a valid density.");w.account.density=p.density;return "Preview display preference saved.";
 case "previewMfa":
  w.account.mfaPreview=p.enabled===true;return "Preview two-step preference updated. No real authentication was changed.";
 case "endMockSession":
  must(w.sessions.some(x=>x.id===p.id&&!x.current),"The current session cannot be ended here.");w.sessions=w.sessions.filter(x=>x.id!==p.id);return "Sample session removed. No real device was signed out.";
 case "saveMockPermissions":
  must(configurableRoles.includes(p.role)&&p.role!=="School administrator","The built-in administrator role is read-only.");
  must(Array.isArray(p.actions)&&p.actions.every(x=>permissionAreas.includes(x)),"Unknown module permission.");
  w.permissionRules[p.role]=[...new Set(p.actions)];return "Sample role matrix saved. Backend access rules are not changed.";
 case "addCampus":{
  const name=label(p.name);must(!w.campuses.some(x=>x.toLowerCase()===name.toLowerCase()),"That campus already exists.");w.campuses.push(name);return "Sample campus added.";}
 case "addAcademicPeriod":{
  const name=label(p.name),start=date(p.start),end=date(p.end);must(start<end,"The end date must be after the start date.");must(!w.terms.some(x=>start<=x.end&&end>=x.start),"This period overlaps an existing period.");w.terms.push({name,start,end});return "Academic period added.";}
 case "checkAdmissionDocs":{
  const row=each(state.applicants,p.id);must(row.status==="In review"||row.status==="Accepted","Only active applications can be checked.");w.admissionChecks[row.id]=p.checked===true;return "Sample document check updated.";}
 case "moveEnrolment":{
  const row=each(state.applicants,p.id);must(row.status==="Enrolled"&&state.groups.some(g=>g.name===p.group),"Select an enrolled learner and an existing group.");row.group=p.group;return "Sample learner moved to the selected group.";}
 case "addLesson":{
  const group=label(p.group),subject=label(p.subject),time=clock(p.time),day=p.day;must(state.groups.some(g=>g.name===group),"Choose an existing group.");must(["Monday","Tuesday","Wednesday","Thursday","Friday"].includes(day),"Choose a weekday.");must(!w.timetable.some(x=>x.group===group&&x.day===day&&x.time===time),"This group already has a lesson in that time slot.");w.timetable.push({group,subject,day,time});return "Lesson added to the sample timetable.";}
 case "scheduleAssessment":{
  const group=label(p.group),name=label(p.name),day=date(p.day);must(state.groups.some(x=>x.name===group),"Choose an existing group.");must(!w.assessments.some(x=>x.group===group&&x.name===name&&x.day===day),"Assessment already scheduled.");w.assessments.push({group,name,day});return "Sample assessment scheduled.";}
 case "correctAttendance":{
  const row=each(state.classes,p.id),valid=["present","late","absent"];
  must(row.time&&valid.includes(p.from)&&valid.includes(p.to)&&p.from!==p.to&&row[p.from]>0,"Choose a submitted register and a valid correction.");
  row[p.from]--;row[p.to]++;w.attendanceCorrections.unshift({group:row.name,from:p.from,to:p.to,reason:label(p.reason,120),at:when});return "Manual attendance correction applied and logged.";}
 case "createInvoice":{
  const amount=money(p.amount),name=label(p.label);state.ledger.push({id:"INV-"+String(5+state.ledger.length-2).padStart(3,"0"),label:name,due:amount,paid:0});return "Sample invoice created. No payment requested.";}
 case "recordExpense":{
  must(["Supplies","Transport","Utilities","Other"].includes(p.category),"Choose an expense category.");w.expenses.push({id:"EXP-"+String(w.expenses.length+1).padStart(2,"0"),label:label(p.label),amount:money(p.amount),category:p.category});return "Sample expense recorded.";}
 case "draftPortalInvite":{
  must(["Parents","Learners","Teachers"].includes(p.audience),"Choose a portal role.");const name=label(p.name);
  must(!w.invites.some(x=>x.name.toLowerCase()===name.toLowerCase()&&x.audience===p.audience),"A draft already exists for that reference and role.");w.invites.push({name,audience:p.audience,status:"Draft only"});return "Sample invitation drafted. Nothing was sent.";}
 case "advanceTransport":{
  const row=each(state.routes,p.id),next={Ready:"In transit","In transit":"Arrived"}[row.status];must(next,"Mark the route ready before departure.");row.status=next;return "Sample route moved to "+next.toLowerCase()+". No GPS is connected.";}
 case "revokeSamplePickup":
  must(["Awaiting verification","Code verified"].includes(state.pickup.status),"This authorization cannot be revoked.");state.pickup.status="Revoked";state.pickup.verifiedUntil=0;return "Sample pickup authorization revoked.";
 case "archiveNotice":{
  const n=state.notices?.[Number(p.index)];must(Number.isInteger(Number(p.index))&&n,"Announcement could not be found.");w.archivedNotices.unshift(state.notices.splice(Number(p.index),1)[0]);return "Sample announcement archived.";}
 default:return null;
 }
}