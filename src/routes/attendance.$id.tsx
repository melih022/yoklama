import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { AttendanceDetail } from '@/components/yoklama/attendance';
export const Route = createFileRoute('/attendance/$id')({
 validateSearch: z.object({q:z.string().optional(),missing:z.boolean().optional()}),
 head:()=>({meta:[{title:'Yoklama detayı · YOKLAMA'},{name:'description',content:'Kişilerin yoklama durumlarını kaydedin ve değişiklikleri takip edin.'},{property:'og:title',content:'Yoklama detayı · YOKLAMA'},{property:'og:description',content:'Kişilerin yoklama durumlarını kaydedin ve değişiklikleri takip edin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: AttendanceDetail,
});
