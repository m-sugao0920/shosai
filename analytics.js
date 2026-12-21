(() => {
  'use strict';
  const id = 'G-8V7BR9QKXF';
  const key = 'shosai-analytics-consent-v1';
  const events = new Map([
    ['baikamo-20261102','read_baikamo'], ['kinmokusei-20261107','read_kinmokusei'],
    ['promise-20261111','read_yakusoku'], ['fuji-20261122','read_fujisan'],
    ['karin-20261125','read_karin'], ['karin2-20261207','read_karin2'],
    ['karin3-20261212','read_karin3']
  ]);
  let stopped = false, loaded = false;
  const counted = new Set();
  try { stopped = localStorage.getItem(key) === 'no'; } catch (_) {}
  const live = location.protocol === 'https:' && location.hostname === 'm-sugao0920.github.io' && location.pathname.startsWith('/shosai/');
  const disableKey = 'ga-disable-' + id;
  window[disableKey] = stopped || !live;
  function start() {
    if (!live || stopped || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    // No advertising consent anywhere. Analytics cookies may be used in Japan only.
    window.gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    window.gtag('consent', 'default', {analytics_storage: 'granted', region: ['JP']});
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: 'shosai', cookie_path: '/shosai/',
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer.split(/[?#]/)[0]
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function render() {
    document.querySelectorAll('[data-analytics-controls]').forEach(container => {
      const wasOpen = container.querySelector('details')?.open || false;
      const parent = container.closest('dialog') || container.closest('main');
      if (parent && parent.lastElementChild !== container) parent.append(container);
      container.innerHTML = `<details ${wasOpen ? 'open' : ''}><summary>プライバシーポリシー・アクセス解析</summary>
        <div class="shosai-analytics-content"><p>「小さな書斎」では、読者数や人気の作品を把握し、サイト改善に役立てるため Google アナリティクスを利用しています。</p>
        <p>日本からのアクセスでは解析用 Cookie を使用します。その他の地域では Cookie を使用しない測定情報が送信される場合があります。ページ閲覧、作品の読書開始、端末・ブラウザ、概略の地域、参照元、利用時間などが Google に送信され、統計として処理されます。広告用のシグナルは無効にしています。しおりはお使いの端末内に保存され、アクセス解析には送信しません。</p>
        <p><a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener noreferrer">Google のサービスを使用するサイトから収集した情報の Google による利用</a> ・ <a href="https://policies.google.com/privacy?hl=ja" target="_blank" rel="noopener noreferrer">Google のプライバシーポリシー</a></p>
        <p>この端末で解析を停止しても読書には影響しません。<a href="#analytics-preference" data-analytics-toggle>${stopped ? 'アクセス解析を再開する' : 'アクセス解析を停止する'}</a>（${stopped ? '停止中' : '停止していません'}）</p></div></details>`;
      container.querySelector('[data-analytics-toggle]').addEventListener('click', e => {e.preventDefault(); setStopped(!stopped);});
    });
  }
  function clearCookies() {
    if (!live) return;
    const names = document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => n === 'shosai_ga' || n.startsWith('shosai_ga_'));
    for (const n of names) {
      document.cookie = n + '=; Max-Age=0; Path=/shosai/; Secure; SameSite=Lax';
      document.cookie = n + '=; Max-Age=0; Path=/shosai/; Domain=' + location.hostname + '; Secure; SameSite=Lax';
    }
  }
  function applyStopped(value) {
    stopped = value;
    window[disableKey] = stopped || !live;
    if (stopped) clearCookies();
    else start();
    render();
  }
  function setStopped(value) {
    try { localStorage.setItem(key, value ? 'no' : 'yes'); } catch (_) {}
    applyStopped(value);
  }
  window.shosaiReadingStart = function(bookId) {
    const event = events.get(bookId);
    if (stopped || !live || !loaded || !event || counted.has(bookId)) return;
    counted.add(bookId);
    window.gtag('event', event);
  };
  window.addEventListener('storage', e => {
    if (e.key === key) applyStopped(e.newValue === 'no');
  });
  render();
  start();
})();
