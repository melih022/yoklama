import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { LoginPage } from '@/components/yoklama/auth';
export const Route = createFileRoute('/login')({
 
 head:()=>({meta:[{title:'Giriş yap · YOKLAMA'},{name:'description',content:'YOKLAMA hesabınıza güvenli giriş yapın veya hesabınızı oluşturun.'},{property:'og:title',content:'Giriş yap · YOKLAMA'},{property:'og:description',content:'YOKLAMA hesabınıza güvenli giriş yapın veya hesabınızı oluşturun.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: LoginPage,
});
