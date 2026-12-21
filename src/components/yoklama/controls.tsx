import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useWorkspace } from './workspace';
export function Choice({value,onChange,items,label,placeholder}:{value:string;onChange:(v:string)=>void;items:{id:string;name:string}[];label:string;placeholder?:string}){return <Select value={value||'__all'} onValueChange={v=>onChange(v==='__all'?'':v)}><SelectTrigger aria-label={label}><SelectValue placeholder={placeholder??label}/></SelectTrigger><SelectContent><SelectItem value="__all">{placeholder??label}</SelectItem>{items.map(i=><SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select>;}
export function StateBadge({state}:{state:string}){const{t}=useWorkspace();return <span className={`state-badge ${state}`}><span/>{t(state==='completed'?'completed':state==='scheduled'?'scheduled':'ongoing')}</span>;}
export function Empty({text}:{text:string}){return <div className="empty-state"><span className="empty-mark">✓</span><p>{text}</p></div>;}
export function PermissionNotice(){const{t}=useWorkspace();return <div className="notice">{t('permissionDenied')}</div>;}
