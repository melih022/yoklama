import { Link, useRouterState } from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, ClipboardCheck, History, ShieldCheck, WifiOff, ArrowUpRight, CircleHelp, X } from 'lucide-react';
import { registerOffline } from '@/lib/offline';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const [help, setHelp] = useState(false);
  const [online, setOnline] = useState(true);
  useEffect(() => { void registerOffline(); const update = () => setOnline(navigator.onLine); update(); window.addEventListener('online', update); window.addEventListener('offline', update); return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); }; }, []);
  return <div className="app-layout">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-icon"><ClipboardCheck size={23}/></span><span>yoklama<span className="brand-dot">.</span></span></Link>
      <div className="sidebar-label">ÇALIŞMA ALANI</div>
      <nav aria-label="Ana menü">{([{ to: '/', label: 'Yoklama al', icon: ClipboardCheck }, { to: '/classes', label: 'Sınıflarım', icon: BookOpen }, { to: '/history', label: 'Yoklama geçmişi', icon: History }] as const).map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={`nav-item ${pathname === to ? 'active' : ''}`}><Icon size={19}/>{label}{pathname === to && <span className="nav-dot"/>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="local-card"><span className="shield-icon"><ShieldCheck size={21}/></span><strong>Sadece sizin cihazınızda.</strong><p>Verileriniz size ait. Hesap yok, bulut yok, karmaşa yok.</p><span className="local-tag"><span/>Yerel depolama</span></div><button className="help-button" onClick={() => setHelp(!help)}><CircleHelp size={18}/>Nasıl çalışır?<ArrowUpRight size={16}/></button><div className="version">Yoklama · v1.0 <span>Özenle sadeleştirildi.</span></div></div>
    </aside>
    <div className="main-area"><header className="topbar"><div className="breadcrumb">Çalışma alanı <span>/</span> <strong>{pathname === '/classes' ? 'Sınıflarım' : pathname === '/history' ? 'Yoklama geçmişi' : 'Yoklama al'}</strong></div><span className="offline-pill"><WifiOff size={14}/>{online ? 'İnternetsiz kullanıma uygun' : 'Şu an çevrimdışısınız'}</span></header>
      {help && <div className="help-panel"><button aria-label="Bilgiyi kapat" onClick={() => setHelp(false)}><X size={18}/></button><strong>Hesapsız. Cihazda. Size ait.</strong><p>Sınıf ekleyin, öğrencileri kaydedin ve günlük yoklamayı tamamlayın. Veriler bu tarayıcıda tutulur; tarayıcı verilerini silmek kayıtları da siler. İnternetsiz yeniden açılış için yayınlanan uygulamayı önce internet bağlantısıyla açın. Önizlemede internetsiz yeniden açılış etkin değildir.</p></div>}
      <main>{children}</main><footer><ShieldCheck size={14}/>Verileriniz bu cihazda saklanır. <span>Giriş yapmadan, gönül rahatlığıyla.</span></footer>
    </div>
  </div>;
}
