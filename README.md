# Yoklama

Hesap girişi gerektirmeyen, cihazda veri saklayan yoklama web uygulaması.

## Özellikler
- Sınıf ve öğrenci ekleme / silme.
- Tarihe göre Var, Yok, Geç ve İzinli durumları.
- Tüm öğrencileri tek dokunuşla Var işaretleme.
- Yoklama kaydetme, aynı sınıf ve günde güncelleme, geçmiş kayıtları inceleme.
- Yerel tarayıcı depolaması; ağ isteği veya sunucu hesabı gerekmez.
- Yayınlanan sürümde ilk bağlantılı açılış sonrası internetsiz kullanım.

Başlangıçtaki 9-A sınıfı ve isimler örnektir. Tarayıcı verilerini silmek kayıtları da siler. Kayıtlar farklı cihazlar arasında eşitlenmez.

## GitHub üzerinde derleme

Proje TanStack Start, React, TypeScript ve Tailwind CSS kullanır. Bun kurulu bir ortamda:

```sh
bun install --frozen-lockfile
bun run test --maxWorkers=2
bun run build
```

GitHub Actions üzerinde `oven-sh/setup-bun@v2` ile Bun kurulduktan sonra aynı komutlar kullanılabilir. Üretim çıktıları `dist/` içindedir. TanStack Start sunucu çıktısı Cloudflare Workers uyumludur; bu çıktı doğrudan GitHub Pages statik sitesi değildir. GitHub'da derleme ile internete yayınlama ayrı adımlardır.

## Android APK (GitHub Actions)

Android uygulaması `expo/` klasöründedir. Ekranlar ve yoklama kuralları APK'nın içine paketlenir; uygulama ilk açılıştan itibaren internetsiz çalışır ve kayıtları yalnızca telefonda tutar. Web sürümüyle kayıt paylaşmaz.

1. GitHub'da **Actions → Android APK → Run workflow** ile derlemeyi başlatın (`expo/` değiştiğinde kendiliğinden de çalışır).
2. Derleme bitince işlemin **Artifacts** bölümünden `yoklama-apk` dosyasını indirin, içindeki `.apk` dosyasını telefona kurun.

APK, Expo'nun genel hata ayıklama anahtarıyla imzalanır: telefona doğrudan kurulur, ancak Google Play'e yüklenemez. Uygulamayı kaldırmak telefondaki kayıtları da siler.

## Geliştirme

```sh
bun install
bun run dev
```

## İnternetsiz kullanım

Çevrimdışı destek `vite-plugin-pwa` tarafından oluşturulan `/sw.js` ile sağlanır. HTTPS üzerinden yayınlanan uygulamayı önce internet bağlantısıyla açın; sınıf, yoklama ve geçmiş sayfalarını bağlantı varken bir kez ziyaret edin. Ardından bu sayfalar ve cihazdaki kayıtlar internet olmadan kullanılabilir. Ana ekrana ekleme tarayıcının paylaş / yükle menüsünden yapılır.

Lovable önizlemesinde, geliştirme ortamında ve iframe içinde uygulama önbelleği özellikle etkin değildir. `?sw=off` uygulama çalışanını devre dışı bırakır. Harici font, görsel veya hizmete çalışma zamanı bağımlılığı yoktur.

## GitHub deposu

Bu hesapsız sürüm `github.com/melih022/yoklama` deposundaki önceki uygulamanın yerine kullanılmak üzere hazırlanmıştır. Önceki sürüm GitHub kayıt geçmişinden erişilebilir. Önceki sürümün hesapları ve buluttaki kayıtları bu uygulamaya otomatik aktarılmaz; yeni kayıtlar yalnızca kullanılan cihazda tutulur.
