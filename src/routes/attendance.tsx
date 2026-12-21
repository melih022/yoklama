import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { AttendanceList } from '@/components/yoklama/attendance';
export const Route = createFileRoute('/attendance')({
 validateSearch: z.object({q:z.string().optional(),group:z.string().optional(),category:z.string().optional(),state:z.string().optional(),page:z.coerce.number().optional()}),
 head:()=>({meta:[{title:'Yoklamalar · YOKLAMA'},{name:'description',content:'Yoklamalarınızı oluşturun, takip edin ve düzenleyin.'},{property:'og:title',content:'Yoklamalar · YOKLAMA'},{property:'og:description',content:'Yoklamalarınızı oluşturun, takip edin ve düzenleyin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: AttendanceList,
});
