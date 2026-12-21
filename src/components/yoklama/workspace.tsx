import { createContext, useContext, useEffect, useState, Suspense, type ReactNode } from 'react';
import { useSuspenseQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { appQuery, writeAction, type Action } from '@/modules/data';
import { demoStats, upsertRecords, type AppData } from '@/modules/model';
import tr from '@/config/translations/tr.json';
import en from '@/config/translations/en.json';
import { toast } from 'sonner';
export type TextKey=keyof typeof tr;
type Context = { data:AppData; demo:boolean; user:User|null; t:(key:TextKey)=>string; lang:'tr'|'en'; setLang:(lang:'tr'|'en')=>void; dark:boolean; setDark:(dark:boolean)=>void; save:(action:Action)=>Promise<void>; busy:boolean; can:(permission:string)=>boolean; online:boolean };
const WorkspaceContext=createContext<Context|null>(null);
export function useWorkspace(){const ctx=useContext(WorkspaceContext);if(!ctx)throw new Error('Workspace required');return ctx;}
export function WorkspaceProvider({children}:{children:ReactNode}) {
 const [ready,setReady]=useState(false);const[user,setUser]=useState<User|null>(null);
 useEffect(()=>{let active=true;const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(active){setUser(session?.user??null);setReady(true);}});void supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setReady(true);}}).catch(()=>{if(active)setReady(true);});return()=>{active=false;subscription.unsubscribe();};},[]);
 if(!ready)return <div className="loading-screen"><span className="brand-mark">✓</span><p>{tr.loading}</p></div>;
 return <Suspense fallback={<div className="loading-screen">{tr.loading}</div>}><WorkspaceData user={user}>{children}</WorkspaceData></Suspense>;
}
function WorkspaceData({children,user}:{children:ReactNode;user:User|null}) {
 const {data}=useSuspenseQuery(appQuery(user?.id??null)); const queryClient=useQueryClient();
 const[locale,setLocale]=useState<'tr'|'en'|null>(null);const[dark,setDark]=useState(false);const[online,setOnline]=useState(true);
 const lang=locale??(data?.settings.locale==='en'?'en':'tr');const t=(key:TextKey)=>(lang==='tr'?tr:en)[key];
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);document.documentElement.lang=lang;},[dark,lang]);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);update();window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);
 const mutation=useMutation({mutationFn:async(action:Action)=>{if(!data)throw new Error('Workspace required');if(user){if(!navigator.onLine)throw new Error('Offline');await writeAction(action,data.organization.id);await queryClient.invalidateQueries({queryKey:['workspace',user.id]});return;}
 queryClient.setQueryData<AppData>(appQuery(null).queryKey,old=>{if(!old)return old;const next=structuredClone(old);const id=crypto.randomUUID();const now=new Date().toISOString();
 switch(action.kind){
 case 'session':next.sessions.unshift({description:'',category_id:null,group_id:null,state:'ongoing',created_at:now,created_by:'demo',...action.value,id:action.value.id??id});break;
 case 'member':next.members.push({category_id:null,group_id:null,email:'',created_at:now,...action.value,id:action.value.id??id});break;
 case 'group':{const row={description:'',...action.value,id:action.value.id??id};const i=next.groups.findIndex(r=>r.id===row.id);if(i<0)next.groups.push(row);else next.groups[i]=row;break;}
 case 'category':{const row={color:'#5B6C9B',...action.value,id:action.value.id??id};const i=next.categories.findIndex(r=>r.id===row.id);if(i<0)next.categories.push(row);else next.categories[i]=row;break;}
 case 'records':next.records=upsertRecords(next.records,action.value.map(r=>({note:'',updated_by:'demo',updated_at:now,...r,id:next.records.find(x=>x.member_id===r.member_id&&x.session_id===r.session_id)?.id??crypto.randomUUID()})));break;
 case 'finish':next.sessions=next.sessions.map(s=>s.id===action.id?{...s,state:'completed'}:s);break;
 case 'delete':{if(action.table==='members'&&next.records.some(r=>r.member_id===action.id))throw new Error('Related records');if(action.table==='groups'&&(next.members.some(m=>m.group_id===action.id)||next.sessions.some(s=>s.group_id===action.id)))throw new Error('Related records');if(action.table==='categories'&&(next.members.some(m=>m.category_id===action.id)||next.sessions.some(s=>s.category_id===action.id)))throw new Error('Related records');if(action.table==='members')next.members=next.members.filter(m=>m.id!==action.id);if(action.table==='groups')next.groups=next.groups.filter(g=>g.id!==action.id);if(action.table==='categories')next.categories=next.categories.filter(c=>c.id!==action.id);if(action.table==='attendance_sessions'){next.sessions=next.sessions.filter(s=>s.id!==action.id);next.records=next.records.filter(r=>r.session_id!==action.id);}break;}
 case 'settings':next.settings={...next.settings,...action.value};break;
 case 'status':next.statuses=next.statuses.map(s=>s.id===action.id?{...s,...action.value}:s);break;
 }
 next.logs.unshift({id,organization_id:'demo',user_id:null,action:action.kind==='delete'?'DELETE':action.kind==='session'||action.kind==='member'?'INSERT':'UPDATE',entity:action.kind==='session'?'attendance_sessions':action.kind==='member'?'members':'attendance_records',entity_id:('id' in action?action.id:null),details:{title:'value' in action&& !Array.isArray(action.value)&&'title' in action.value?String(action.value.title):''},created_at:now});next.stats=demoStats(next);return next;});
 },onError:(error)=>toast.error(error.message==='Related records'?t('deleteBlocked'):!online?t('offline'):t('error')),onSuccess:()=>toast.success(t('success'))});
 if(!data)return <Onboarding onCreated={()=>queryClient.invalidateQueries({queryKey:['workspace']})} />;
 return <WorkspaceContext.Provider value={{data,user,demo:!user,t,lang,setLang:setLocale,dark,setDark,save:mutation.mutateAsync,busy:mutation.isPending,can:p=>data.permissions.includes(p),online}}>{children}</WorkspaceContext.Provider>;
}
function Onboarding({onCreated}:{onCreated:()=>Promise<void>}){
 const[name,setName]=useState('');const[busy,setBusy]=useState(false);
 async function create(e:React.FormEvent){e.preventDefault();setBusy(true);try{const[{DEFAULT_ROLES},{DEFAULT_STATUSES},{DEFAULT_CATEGORIES}]=await Promise.all([import('@/config/roles.config'),import('@/config/statuses.config'),import('@/config/categories.config')]);const{error}=await supabase.rpc('create_organization',{org_name:name,default_roles:DEFAULT_ROLES,default_statuses:DEFAULT_STATUSES,default_categories:DEFAULT_CATEGORIES});if(error)throw error;await onCreated();}catch{toast.error(tr.error);}finally{setBusy(false);}}
 return <div className="loading-screen"><div className="panel onboarding"><span className="brand-mark">✓</span><h1>{tr.onboardingTitle}</h1><p>{tr.onboardingDesc}</p><form onSubmit={create}><label>{tr.orgName}<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} /></label><button className="btn primary" disabled={busy}>{busy?tr.saving:tr.create}</button></form></div></div>;
}
