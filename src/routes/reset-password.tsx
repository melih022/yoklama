import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ResetPasswordPage } from '@/components/yoklama/auth';
export const Route = createFileRoute('/reset-password')({
 
 head:()=>({meta:[{title:'Şifre sıfırlama · YOKLAMA'},{name:'description',content:'YOKLAMA hesabınızın şifresini güvenle sıfırlayın.'},{property:'og:title',content:'Şifre sıfırlama · YOKLAMA'},{property:'og:description',content:'YOKLAMA hesabınızın şifresini güvenle sıfırlayın.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: ResetPasswordPage,
});
