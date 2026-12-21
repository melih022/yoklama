import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { SettingsPage } from '@/components/yoklama/secondary';
export const Route = createFileRoute('/settings')({
 
 head:()=>({meta:[{title:'Ayarlar · YOKLAMA'},{name:'description',content:'Kuruluşunuzun adını, görünümünü ve yoklama durumlarını özelleştirin.'},{property:'og:title',content:'Ayarlar · YOKLAMA'},{property:'og:description',content:'Kuruluşunuzun adını, görünümünü ve yoklama durumlarını özelleştirin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: SettingsPage,
});
