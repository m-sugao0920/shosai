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
  let choice = null, loaded = false;
  const counted = new Set();
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (choice !== 'yes' && choice !== 'no') choice = null;
  const live = location.protocol === 'https:' && location.hostname === 'm-sugao0920.github.io' && location.pathname.startsWith('/shosai/');
  window['ga-disable-' + id] = choice !== 'yes' || !live;
  function start() {
    if (!live || choice !== 'yes' || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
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
      container.innerHTML = `<details ${choice === null ? 'open' : ''}><summary>アクセス解析・プライバシー${choice === null ? '' : choice === 'yes' ? '（許可中）' : '（停止中）'}</summary>
        <div class="shosai-analytics-content"><p>読者数や人気の作品を知るため、許可した場合のみ Google アナリティクスを使用します。許可しなくても全作品を読めます。</p>
        <div class="shosai-analytics-actions"><button type="button" data-analytics-choice="yes" aria-pressed="${choice === 'yes'}">許可する</button><button type="button" data-analytics-choice="no" aria-pressed="${choice === 'no'}">許可しない</button></div>
        <details><summary>収集する情報について</summary><p>ページ閲覧、作品の読書開始、端末・ブラウザ、概略の地域などの情報を統計のために利用します。Google は Cookie 等を使って情報を処理します。広告用のシグナルは無効にしています。ここで許可を変更できます。しおりは端末内に保存され、解析用には送信しません。</p><p><a href="https://policies.google.com/privacy?hl=ja" target="_blank" rel="noopener noreferrer">Google のプライバシーポリシー</a> ・ <a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener noreferrer">Google による情報の利用</a></p></details></div></details>`;
      container.querySelectorAll('[data-analytics-choice]').forEach(button => button.addEventListener('click', () => setChoice(button.dataset.analyticsChoice)));
    });
  }
  function setChoice(value) {
    choice = value;
    try { localStorage.setItem(key, choice); } catch (_) {}
    window['ga-disable-' + id] = choice !== 'yes' || !live;
    if (choice === 'yes') start();
    if (choice === 'no' && live) {
      document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => n.startsWith('shosai_ga') || n.startsWith('shosai_ga_')).forEach(n => {
        document.cookie = n + '=; Max-Age=0; Path=/shosai/; Secure; SameSite=Lax';
        document.cookie = n + '=; Max-Age=0; Path=/shosai/; Domain=' + location.hostname + '; Secure; SameSite=Lax';
      });
    }
    render();
  }
  window.shosaiReadingStart = function(bookId) {
    const event = events.get(bookId);
    if (choice !== 'yes' || !live || !loaded || !event || counted.has(bookId)) return;
    counted.add(bookId);
    window.gtag('event', event);
  };
  window.addEventListener('storage', e => {
    if (e.key === key) {
      choice = e.newValue === 'yes' || e.newValue === 'no' ? e.newValue : null;
      window['ga-disable-' + id] = choice !== 'yes' || !live;
      if (choice === 'yes') start();
      render();
    }
  });
  render();
  start();
})();
