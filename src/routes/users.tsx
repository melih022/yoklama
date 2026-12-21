import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { People } from '@/components/yoklama/directory';
export const Route = createFileRoute('/users')({
 validateSearch: z.object({q:z.string().optional(),group:z.string().optional(),category:z.string().optional(),state:z.string().optional(),page:z.coerce.number().optional()}),
 head:()=>({meta:[{title:'Kullanıcılar · YOKLAMA'},{name:'description',content:'Kuruluşunuzdaki kişileri ve grup dağılımını yönetin.'},{property:'og:title',content:'Kullanıcılar · YOKLAMA'},{property:'og:description',content:'Kuruluşunuzdaki kişileri ve grup dağılımını yönetin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: People,
});
