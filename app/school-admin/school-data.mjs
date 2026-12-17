const registers=[
["p5a","Primary 5A","Primary","M. Osei","08:04",29,27,1,1],
["p5b","Primary 5B","Primary","E. Asare","",28,0,0,0],
["p6a","Primary 6A","Primary","S. Mensah","08:07",31,29,0,2],
["j1a","JHS 1A","Junior High","K. Amankwah","08:10",30,28,1,1],
["j1b","JHS 1B","Junior High","A. Boateng","08:12",29,28,1,0],
["j2a","JHS 2A","Junior High","D. Addo","",32,0,0,0],
["j2b","JHS 2B","Junior High","F. Nartey","08:15",30,30,0,0],
["j3a","JHS 3A","Junior High","N. Yeboah","08:19",31,30,0,1],
];
export const classes=registers.map(([id,name,level,teacher,time,enrolled,present,late,absent])=>({id,name,level,teacher,time,enrolled,present,late,absent}));
export const queue=[
{id:"j2a-register",kind:"Register due",classId:"j2a",title:"JHS 2A register not submitted",detail:"Check with the class teacher before updating the attendance report.",time:"08:30"},
{id:"p5b-register",kind:"Register due",classId:"p5b",title:"Primary 5B register not submitted",detail:"The office is still waiting for this class’s morning register.",time:"08:30"},
{id:"p6a-absence",kind:"Absence",classId:"p6a",title:"Two absences in Primary 6A",detail:"Review the submitted register and check whether the school has an explanation on file. No messages are sent from this preview.",time:"08:07"},
{id:"j1a-late",kind:"Late arrival",classId:"j1a",title:"Late arrival logged for JHS 1A",detail:"One learner was marked late in the submitted register. Note the follow-up if the office has reviewed it.",time:"08:10"},
{id:"j3a-absence",kind:"Absence",classId:"j3a",title:"One absence in JHS 3A",detail:"Review whether the absence needs a call. This demo contains no names or family contact details.",time:"08:19"},
];
export function overview(rows){let enrolled=0,recorded=0,present=0,late=0,absent=0,submitted=0;
for(const r of rows){enrolled+=r.enrolled;if(!r.time)continue;submitted++;recorded+=r.enrolled;present+=r.present;late+=r.late;absent+=r.absent;}
return {enrolled,recorded,present,late,absent,submitted,expected:rows.length,rate:recorded?Math.round(1000*(present+late)/recorded)/10:null};}
export function visibleQueue(entries,rows,filter,reviewed,query=""){const q=query.trim().toLowerCase();return entries.filter(item=>rows.some(r=>r.id===item.classId)&&(filter==="All open"?!reviewed.includes(item.id):filter==="Reviewed"?reviewed.includes(item.id):item.kind===filter&&!reviewed.includes(item.id))&&(!q||(item.title+" "+item.kind).toLowerCase().includes(q)));}
