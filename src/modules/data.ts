import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database, Json } from '@/integrations/supabase/types';
import { createDemo } from './demo';
import { dayKey, type AppData, type Row } from './model';
async function all<T extends keyof Database['public']['Tables']>(table:T, org:string): Promise<Row<T>[]> {
 const rows: Row<T>[]=[]; let offset=0;
 for(;;) { const {data,error}=await supabase.from(table).select('*').filter('organization_id','eq',org).order(table==='app_settings'?'organization_id':table==='role_permissions'?'role_id':'id').range(offset,offset+199); if(error)throw error; const page=data as unknown as Row<T>[]; if(!page.length)break; rows.push(...page);offset+=page.length; }
 return rows;
}
export const appQuery=(userId: string | null)=>queryOptions({queryKey:['workspace',userId??'demo'],queryFn:async():Promise<AppData|null>=>{
 if(!userId)return createDemo();
 const {data:orgs,error}=await supabase.from('organizations').select('id,name').order('id').limit(1);if(error)throw error;const organization=orgs[0];if(!organization)return null;
 const org=organization.id;
 const [members,groups,categories,statuses,sessions,records,logs,settings,roles,rp,notifications,statsResult]=await Promise.all([all('members',org),all('groups',org),all('categories',org),all('attendance_statuses',org),all('attendance_sessions',org),all('attendance_records',org),all('audit_logs',org),all('app_settings',org),all('roles',org),all('role_permissions',org),all('notifications',org),supabase.rpc('dashboard_stats',{org,day:dayKey()})]);
 if(statsResult.error)throw statsResult.error;
 const {data:myRoles,error:roleError}=await supabase.from('user_roles').select('role_id').eq('organization_id',org).eq('user_id',userId);if(roleError)throw roleError;
 const ids=new Set(myRoles.map(r=>r.role_id));const stats=statsResult.data as unknown as AppData['stats'];
 return {organization,members,groups,categories,statuses,sessions,records,logs,settings:settings[0]??{organization_id:org,app_name:'YOKLAMA',primary_color:'#172B4D',logo_url:null,locale:'tr',date_format:'dd.MM.yyyy'},roles,permissions:rp.filter(r=>ids.has(r.role_id)).map(r=>r.permission_id),notifications,stats};
},staleTime:30_000});
export type Action =
 |{ kind:'session'; value: Database['public']['Tables']['attendance_sessions']['Insert'] }
 |{ kind:'member'; value: Database['public']['Tables']['members']['Insert'] }
 |{ kind:'group'; value: Database['public']['Tables']['groups']['Insert'] }
 |{ kind:'category'; value: Database['public']['Tables']['categories']['Insert'] }
 |{ kind:'records'; value: Database['public']['Tables']['attendance_records']['Insert'][] }
 |{ kind:'finish'; id:string }
 |{ kind:'delete'; table:'attendance_sessions'|'members'|'groups'|'categories'; id:string }
 |{ kind:'settings'; value:Database['public']['Tables']['app_settings']['Update'] }
 |{ kind:'status'; id:string; value:Database['public']['Tables']['attendance_statuses']['Update'] };
export async function writeAction(action:Action,org:string) {
 const {data,error:authError}=await supabase.auth.getUser();if(authError||!data.user)throw new Error('Authentication required');
 switch(action.kind) {
 case 'session': {const {error}=await supabase.from('attendance_sessions').insert({...action.value,organization_id:org,created_by:data.user.id});if(error)throw error;break;}
 case 'member': {const {error}=await supabase.from('members').insert({...action.value,organization_id:org});if(error)throw error;break;}
 case 'group': {const {error}=await supabase.from('groups').upsert({...action.value,organization_id:org});if(error)throw error;break;}
 case 'category': {const {error}=await supabase.from('categories').upsert({...action.value,organization_id:org});if(error)throw error;break;}
 case 'records': {const {error}=await supabase.from('attendance_records').upsert(action.value.map(r=>({...r,organization_id:org,updated_by:data.user.id,updated_at:new Date().toISOString()})),{onConflict:'session_id,member_id'});if(error)throw error;break;}
 case 'finish': {const {error}=await supabase.from('attendance_sessions').update({state:'completed'}).eq('id',action.id).eq('organization_id',org);if(error)throw error;break;}
 case 'delete': {const {error}=await supabase.from(action.table).delete().eq('id',action.id).eq('organization_id',org);if(error)throw error;break;}
 case 'settings': {const {error}=await supabase.from('app_settings').update(action.value).eq('organization_id',org);if(error)throw error;break;}
 case 'status': {const {error}=await supabase.from('attendance_statuses').update(action.value).eq('id',action.id).eq('organization_id',org);if(error)throw error;break;}
 }
}
export function logDetails(value:Json) { if(value&&typeof value==='object'&&!Array.isArray(value)){const after=value['after'];if(after&&typeof after==='object'&&!Array.isArray(after))return String(after['title']??after['name']??'');return String(value['title']??'');}return ''; }
