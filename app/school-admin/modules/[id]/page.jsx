import {notFound} from "next/navigation";
import SchoolAdmin from "../../school-admin";
import {modules} from "../../modules.config.mjs";
const aliases={students:"Students",teachers:"Teacher Portal",announcements:"Announcements",logs:"Activity Logs",settings:"Settings"};
const ids=[...modules.map(m=>m.id),...Object.keys(aliases)];
export const dynamicParams=false;
export function generateStaticParams(){return ids.map(id=>({id}));}
export async function generateMetadata({params}){const {id}=await params;const title=aliases[id]||modules.find(x=>x.id===id)?.title||"School Admin";return {title:title+" | NexBridge EduOS",robots:{index:false,follow:false}};}
export default async function Page({params}){const {id}=await params;if(!ids.includes(id))notFound();return <SchoolAdmin moduleId={id}/>;}
