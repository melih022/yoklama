import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Directory } from '@/components/yoklama/directory';
export const Route = createFileRoute('/categories')({
 
 head:()=>({meta:[{title:'Kategoriler · YOKLAMA'},{name:'description',content:'Kişileri özelleştirilebilir kategorilerle düzenleyin.'},{property:'og:title',content:'Kategoriler · YOKLAMA'},{property:'og:description',content:'Kişileri özelleştirilebilir kategorilerle düzenleyin.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: () => <Directory kind="categories"/>,
});
