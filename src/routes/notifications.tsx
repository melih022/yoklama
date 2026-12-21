import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { NotificationsPage } from '@/components/yoklama/secondary';
export const Route = createFileRoute('/notifications')({
 
 head:()=>({meta:[{title:'Bildirimler · YOKLAMA'},{name:'description',content:'Kuruluş bildirimleri ve gelişmeleri.'},{property:'og:title',content:'Bildirimler · YOKLAMA'},{property:'og:description',content:'Kuruluş bildirimleri ve gelişmeleri.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: NotificationsPage,
});
