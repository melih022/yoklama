# YOKLAMA

Mobil öncelikli yoklama platformunun ilk aşaması. React + TypeScript, TanStack Start, Tailwind CSS ve Lovable Cloud.

## Kurulum ve çalıştırma
`bun install` ve `bun run dev`. Test: `bun run test -- --maxWorkers=2`. Yayın çıktısı: `bun run build`.

## Bağlantı ve ortam değişkenleri
Lovable Cloud bağlantısı hazırdır. `.env.example` yalnızca açık bağlantı değişkenlerini listeler. Gerçek özel anahtarlar ve şifreler kodda tutulmaz. Şema `drizzle/migrations` altında platform tarafından yönetilir; şema değişiklikleri Lovable üzerinden uygulanır.

## İlk yönetici hesabı
`/login` sayfasında hesap oluşturun. E-postanızı doğruladıktan sonra giriş yapın ve kuruluşunuzu oluşturun. Yeni kuruluşun kurucusuna ilk yapılandırılmış rol ve tüm izinler atanır. Bu sadece kendi yeni kuruluşunuza erişim sağlar. Kişi listesine eklenen kişiler otomatik giriş hesabı değildir; üyelik daveti ve yetki yönetimi sonraki aşamadadır.

## Demo ve canlı kullanım
Giriş yapılmadığında açıkça etiketlenmiş, bellekte tutulan demo açılır. Sayfa yenilenince demo değişiklikleri sıfırlanır. Giriş yapan kullanıcı yalnızca kendi kuruluşunun Cloud kayıtlarını görür. Üretime örnek kişi/yoklama yüklenmez.

## Merkezi yapılandırma
`src/config/`: uygulama, roller, izinler, kategoriler, durumlar, menüler ve gösterge kartları. `translations/tr.json` ve `en.json` temel metinleri yönetir. İlk kuruluş oluşturulurken varsayılan rol/kategori/durumlar bu dosyalardan alınır. Mevcut kuruluş verilerini değiştirmek için ayarlar ekranını kullanın. Uygulama adı, dil, tarih formatı ve durum adları/renkleri Cloud'da saklanır. Tüm menü/metinlerin dinamik düzenlenmesi sonraki aşamadadır.

## GitHub
Proje sahibi Project settings → Git üzerinden GitHub hesabını bağlamalı, yeni özel `yoklama` deposunu oluşturmalı ve geliştirme için feature dalını seçmelidir. Ajan Git bağlantısı veya dal seçimi yapamaz; `melih022/yoklama` bağlantısı yapılmış değildir. Mevcut platform çalışma dalında yapılan kayıtlar yayın anlamına gelmez.

## Yayına alma ve PWA
Lovable Publish ile yayınlayın. Manifest ana ekran ekleme bilgisini içerir. Henüz offline önbellek veya güvenli çevrimdışı senkronizasyon yoktur; internet olmadan kayıt gönderilemez. iOS/Android ana ekrana ekleme ve PWA yükleme cihaz üzerinde henüz doğrulanmamıştır.

## APK / iOS hazırlama
Bu teslim native uygulama veya APK değildir. İleride Capacitor entegrasyonu, yayın adresinin yönlendirme ve OAuth testleri, Android Studio/Xcode projeleri ve mağaza hesapları gereklidir. TanStack sunucu işlevleri APK içinde çalışmaz; yayınlanmış Cloud hizmeti kullanılmalıdır.

## Yedekler
Lovable Cloud günlük veritabanı yedekleri sağlar. More → Database → Manage → Backups üzerinden mevcut yedekleri inceleyin. Geri yükleme sonraki verileri kaybettirir ve şemayı da geri alır. Storage dosyaları yedeklere dahil değildir. Tam dışa aktarma More → Database → Manage → Settings → Export data üzerinden yapılır; bu teslimde uygulama içi geri yükleme yoktur.

## Açık kapsam
QR/kamera, offline güvenli kuyruk ve çatışma çözümü, PDF/Excel, grup bazlı özel yetkiler, üyelik davetleri, dinamik rol düzenleme, zamanlanmış bildirimler, logo yükleme, tüm arayüz metinlerini yönetme, geri dönüşlü silme ve native paketleme henüz tamamlanmadı. Ayrıntılar `roadmap.md` içinde. Üretim kullanımı öncesi giriş, kuruluş izolasyonu ve yetki kontrolleri gerçek hesaplarla doğrulanmalıdır.
