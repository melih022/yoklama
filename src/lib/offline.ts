export async function registerOffline() {
  if (!('serviceWorker' in navigator)) return;
  const host = location.hostname.toLowerCase();
  const label = host.split('.')[0] ?? '';
  const preview = ((host.endsWith('.lovable.app') || host.endsWith('.gpt-eng.com') || host.endsWith('.gptengineer.run')) && (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) || /^project--.+-dev$/.test(label))) || ['lovableproject.com', 'lovableproject-dev.com', 'beta.lovable.dev'].some(domain => host === domain || host.endsWith(`.${domain}`));
  if (!import.meta.env.PROD || window.self !== window.top || preview || new URLSearchParams(location.search).get('sw') === 'off') {
    for (const registration of await navigator.serviceWorker.getRegistrations()) {
      const worker = registration.active ?? registration.waiting ?? registration.installing;
      if (worker && new URL(worker.scriptURL).pathname === '/sw.js') await registration.unregister();
    }
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    if (!(await cache.match(location.pathname))) await cache.add(location.pathname).catch(() => {});
  } catch { /* Offline setup can be retried on the next connected visit. */ }
}
