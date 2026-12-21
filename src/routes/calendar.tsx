import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { CalendarPage } from '@/components/yoklama/secondary';
export const Route = createFileRoute('/calendar')({
 validateSearch: z.object({month:z.string().optional(),day:z.string().optional()}),
 head:()=>({meta:[{title:'Takvim · YOKLAMA'},{name:'description',content:'Geçmiş ve gelecek yoklamaları takvimde inceleyin.'},{property:'og:title',content:'Takvim · YOKLAMA'},{property:'og:description',content:'Geçmiş ve gelecek yoklamaları takvimde inceleyin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: CalendarPage,
});
