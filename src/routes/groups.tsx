import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Directory } from '@/components/yoklama/directory';
export const Route = createFileRoute('/groups')({
 
 head:()=>({meta:[{title:'Gruplar · YOKLAMA'},{name:'description',content:'Ekibinizi gruplar halinde yönetin.'},{property:'og:title',content:'Gruplar · YOKLAMA'},{property:'og:description',content:'Ekibinizi gruplar halinde yönetin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: () => <Directory kind="groups"/>,
});
