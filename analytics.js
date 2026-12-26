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
        <p>日本からのアクセスでは解析用 Cookie を使用します。その他の地域では Cookie を使用しない測定情報が送信される場合があります。ページ閲覧、作品の目次・章の表示、紹介ビデオ・朗読リンクのクリック、読書画面の表示時間、端末・ブラウザ、概略の地域、参照元、利用時間などが Google に送信され、統計として処理されます。広告用のシグナルは無効にしています。しおりはお使いの端末内に保存され、アクセス解析には送信しません。読書画面の表示時間は、実際に読んでいる時間とは限りません。</p>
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
    resetReadingClock();
    stopped = value;
    window[disableKey] = stopped || !live;
    if (stopped) clearCookies();
    else start();
    render();
    syncReading();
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
  // Custom metrics: analytics is strictly isolated from reading/navigation.
  const canMeasure = () => live && loaded && !stopped && typeof window.gtag === 'function';
  function send(name, params) {
    if (!canMeasure()) return false;
    try { window.gtag('event', name, params); return true; } catch (_) { return false; }
  }
  function bookParams(bookId, bookTitle) {
    if (!events.has(bookId)) return null;
    return {book_id: bookId, book_title: String(bookTitle || '').slice(0,100)};
  }
  function chapterParams(ch) {
    if (!ch || !ch.chapterId) return null;
    const params = bookParams(ch.bookId, ch.bookTitle);
    if (!params) return null;
    return {...params, chapter_id: String(ch.chapterId).slice(0,100), chapter_title: String(ch.chapterTitle || '').slice(0,100)};
  }
  window.shosaiBookOpen = (id, title) => { const p = bookParams(id,title); if(p) send('shosai_book_open',p); };
  window.shosaiVideoClick = (id, title) => { const p = bookParams(id,title); if(p) send('shosai_promo_click',p); };
  window.shosaiAudioClick = ch => { const p = chapterParams(ch); if(p) send('shosai_audio_click',p); };

  let reading = null, readingSince = null, remainder = 0, announced = false;
  function resetReadingClock() { readingSince = null; remainder = 0; announced = false; }
  function flushReading() {
    if (readingSince === null || !reading) return;
    const now = performance.now();
    // Cap long gaps (e.g. a suspended computer or browser timer).
    const elapsed = Math.min(35000, Math.max(0, now - readingSince)) + remainder;
    readingSince = now;
    const seconds = Math.floor(elapsed / 1000);
    remainder = elapsed - seconds * 1000;
    if (seconds > 0) send('shosai_reading_time', {...reading, reading_seconds:seconds});
  }
  function syncReading() {
    const active = canMeasure() && reading && document.visibilityState === 'visible' && document.hasFocus() && !document.querySelector('dialog[open]');
    if (!active) {
      flushReading(); readingSince = null; return;
    }
    if (!announced) {
      announced = send('shosai_chapter_open', reading);
      if (announced) window.shosaiReadingStart(reading.book_id);
    }
    if (readingSince === null) readingSince = performance.now();
  }
  window.shosaiReadingContext = ch => {
    flushReading();
    resetReadingClock();
    reading = chapterParams(ch);
    syncReading();
  };
  // Preserve the existing privacy switch and pause timers whenever the reader is hidden.
  const observer = new MutationObserver(syncReading);
  document.querySelectorAll('dialog').forEach(el => observer.observe(el,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',syncReading);
  window.addEventListener('focus',syncReading);
  window.addEventListener('blur',syncReading);
  window.addEventListener('pagehide',()=>{flushReading();readingSince=null;});
  window.addEventListener('pageshow',syncReading);
  setInterval(()=>{syncReading();if(readingSince!==null)flushReading();},30000);
  window.addEventListener('storage', e => {
    if (e.key === key) applyStopped(e.newValue === 'no');
  });
  render();
  start();
})();
