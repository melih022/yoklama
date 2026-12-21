import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ReportsPage } from '@/components/yoklama/secondary';
export const Route = createFileRoute('/reports')({
 validateSearch: z.object({from:z.string().optional(),to:z.string().optional(),group:z.string().optional()}),
 head:()=>({meta:[{title:'Raporlar · YOKLAMA'},{name:'description',content:'Yoklama kayıtlarından hesaplanan katılım özetleri.'},{property:'og:title',content:'Raporlar · YOKLAMA'},{property:'og:description',content:'Yoklama kayıtlarından hesaplanan katılım özetleri.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: ReportsPage,
});
