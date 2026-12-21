import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/yoklama/dashboard';
export const Route = createFileRoute('/')({
 head:()=>({meta:[{title:'Genel Bakış · YOKLAMA'},{name:'description',content:'Ekibinizin katılımını takip edin, yoklamaları yönetin ve kuruluşunuza özel güvenli çalışma alanını keşfedin.'},{property:'og:title',content:'Genel Bakış · YOKLAMA'},{property:'og:description',content:'Modern, güvenli ve mobil öncelikli yoklama yönetimi.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Dashboard,
});
