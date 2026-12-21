import { DEFAULT_CATEGORIES } from '@/config/categories.config';
import { DEFAULT_STATUSES } from '@/config/statuses.config';
import { DEFAULT_ROLES } from '@/config/roles.config';
import { PERMISSIONS } from '@/config/permissions.config';
import { dayKey, demoStats, type AppData } from './model';
export function createDemo(): AppData {
 const org='demo'; const now=new Date(); const today=dayKey(now);
 const groups=['Merkez Ofis','Operasyon Ekibi','Saha Ekibi'].map((name,i)=>({id:`group-${i}`,organization_id:org,name,description:''}));
 const categories=DEFAULT_CATEGORIES.map((c,i)=>({...c,id:`category-${i}`,organization_id:org}));
 const statuses=DEFAULT_STATUSES.map(s=>({id:s.code,organization_id:org,code:s.code,name:s.name,color:s.color,counts_as_present:s.present}));
 const names=['Ahmet Yılmaz','Elif Demir','Mehmet Kaya','Zeynep Çelik','Mustafa Şahin','Ayşe Yıldız','Emre Arslan','Selin Aydın','Burak Koç','Ece Aksoy','Can Öztürk','Deniz Karaca','İrem Güneş','Mert Yalçın','Seda Acar','Onur Tekin','Büşra Kurt','Ali Özdemir','Derya Polat','Oğuz Erdem','Ceren Kılıç','Hakan Çetin','Melis Eren','Tolga Aslan'];
 const members=names.map((name,i)=>({id:`member-${i}`,organization_id:org,name,email:`person${i+1}@example.com`,category_id:`category-${i%5}`,group_id:`group-${Math.floor(i/8)}`,created_at:now.toISOString()}));
 const sessions: AppData['sessions']=[]; const records: AppData['records']=[];
 for(let ago=6;ago>=0;ago--) {
  const d=new Date(now); d.setDate(d.getDate()-ago); const date=dayKey(d); const id=`session-day-${ago}`;
  sessions.push({id,organization_id:org,title:ago===0?'Günlük Personel Yoklaması':'Günlük Personel Yoklaması',date,start_time:'09:00',end_time:'09:30',group_id:null,category_id:null,description:'Günlük ekip katılım kontrolü',created_by:org,state:'completed',created_at:d.toISOString()});
  members.forEach((m,i)=>records.push({id:`${id}-${m.id}`,organization_id:org,session_id:id,member_id:m.id,status_id:i<18+(ago%3)?'present':i<21?'absent':i<23?'leave':'medical',note:'',updated_by:org,updated_at:d.toISOString()}));
 }
 sessions.push({id:'session-active',organization_id:org,title:'Operasyon Ekibi Yoklaması',date:today,start_time:'13:00',end_time:'14:00',group_id:'group-1',category_id:null,description:'Öğleden sonra ekip kontrolü',created_by:org,state:'ongoing',created_at:now.toISOString()});
 members.filter(m=>m.group_id==='group-1').slice(0,5).forEach(m=>records.push({id:`active-${m.id}`,organization_id:org,session_id:'session-active',member_id:m.id,status_id:'present',note:'',updated_by:org,updated_at:now.toISOString()}));
 const future=new Date(now); future.setDate(future.getDate()+1);
 sessions.push({id:'session-future',organization_id:org,title:'Saha Ekibi Yoklaması',date:dayKey(future),start_time:'08:30',end_time:'09:00',group_id:'group-2',category_id:null,description:'',created_by:org,state:'scheduled',created_at:now.toISOString()});
 const data: AppData={organization:{id:org,name:'Yoklama Demo Kuruluşu'},members,groups,categories,statuses,sessions,records,logs:[{id:'log-1',organization_id:org,user_id:null,action:'INSERT',entity:'attendance_sessions',entity_id:'session-active',details:{title:'Operasyon Ekibi Yoklaması'},created_at:now.toISOString()},{id:'log-2',organization_id:org,user_id:null,action:'UPDATE',entity:'attendance_sessions',entity_id:'session-day-0',details:{title:'Günlük Personel Yoklaması'},created_at:now.toISOString()}],settings:{organization_id:org,app_name:'YOKLAMA',logo_url:null,primary_color:'#172B4D',locale:'tr',date_format:'dd.MM.yyyy'},roles:DEFAULT_ROLES.map((r,i)=>({...r,id:`role-${i}`,organization_id:org})),permissions:[...PERMISSIONS],notifications:[],stats:{members:0,sessions:0,completed:0,ongoing:0,statuses:{}}};
 data.stats=demoStats(data); return data;
}
