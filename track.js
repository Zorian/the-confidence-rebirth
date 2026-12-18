// Tracking for the main site and quiz. Paste the IDs once here; nothing loads while they are empty.
// Nothing loads until the visitor taps "Accept" on the cookie note (UK/EU consent).
const META_PIXEL_ID = "28770727929290023"; // Meta Events Manager > Data sources > Pixel ID
const GA_ID = "G-78HBX3FRHW";       // Google Analytics 4 measurement ID, e.g. G-XXXXXXX
const SHOW_COOKIE_NOTE = true;       // Cookie strip on. Set to false to hide it.
const CAPI_HOOK = "https://script.google.com/macros/s/AKfycbxDEqdLdq58AbcR_T4xWSi87eAM8qYzK57TpJ39rxHWa_yIdoE49zC7KVcAFndfSUwefA/exec"; // Conversions API relay (Apps Script /exec URL). Empty = off. Turn on only once the Apps Script has the capi() code.
(function(){
  const KEY = "tcr-consent";
  const get = () => { try { return localStorage.getItem(KEY); } catch(e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch(e) {} };
  let loaded = false; const queue = [];

  function load(){
    if (loaded) return; loaded = true;
    if (META_PIXEL_ID) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
      s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', META_PIXEL_ID); const pv = eid(); fbq('track', 'PageView', {}, { eventID: pv }); setTimeout(() => capi('PageView', pv, {}), 1500);
    }
    if (GA_ID) {
      const g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', GA_ID);
    }
    queue.splice(0).forEach(a => std.apply(null, a));
  }

  // Standard events Meta and Google optimise ads on. Queued until consent, dropped if declined.
  function std(meta, ga, data){
    if (!loaded) { if (get() !== "no") queue.push([meta, ga, data]); return; }
    const id = eid();
    try { window.fbq && fbq('track', meta, data || {}, { eventID: id }); } catch(e) {}
    capi(meta, id, data);
    try { window.gtag && gtag('event', ga, data || {}); } catch(e) {}
  }
  window.tcrStd = std;

  // Conversions API: the same event goes server side through Apps Script, with the same ID so Meta counts it once.
  // Only runs after the visitor taps Accept, like the pixel.
  const user = {};
  window.tcrSetUser = u => { Object.keys(u || {}).forEach(k => { if (u[k]) user[k] = String(u[k]); }); };
  function eid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function cookie(n){ const m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function capi(name, id, data){
    if (!CAPI_HOOK || !META_PIXEL_ID) return;
    const fbclid = new URLSearchParams(location.search).get('fbclid');
    const body = { type: 'capi', event_name: name, event_id: id, url: location.href, ua: navigator.userAgent,
      fbp: cookie('_fbp'), fbc: cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : ''),
      custom_data: data || {}, email: user.email, phone: user.phone, name: user.name };
    try { fetch(CAPI_HOOK, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }).catch(() => {}); } catch(e) {}
  }

  // Calendly redirects here after a booking (?booked=1): count it and say it worked.
  const qs = new URLSearchParams(location.search);
  if (qs.get('booked') === '1') {
    std('Schedule', 'book_call', { content_name: 'Sales call' });
    qs.delete('booked'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash);
    const show = () => note('<b>Your call is booked.</b> Check your email for the time and link.', 7000);
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', show) : show();
  }

  const css = `.tcr-slip{position:fixed;left:16px;bottom:16px;z-index:9999;max-width:340px;padding:18px 18px 16px;background:#fffdf6;color:#212322;
    background-image:repeating-linear-gradient(#fffdf6 0 25px,#d9e4ef 25px 26px);border-radius:4px;box-shadow:0 10px 30px rgba(33,35,34,.18);
    font:400 15px/1.5 "Archivo","Helvetica Neue",Arial,sans-serif;transform:rotate(-.6deg);animation:tcrIn .45s cubic-bezier(.2,.8,.2,1) both}
  .tcr-slip:before{content:"";position:absolute;top:-9px;left:50%;width:84px;height:20px;margin-left:-42px;background:rgba(255,222,23,.75);transform:rotate(2deg)}
  .tcr-slip p{margin:0 0 12px}.tcr-slip a{color:inherit}
  .tcr-slip .row{display:flex;gap:8px}
  .tcr-slip button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid #212322;font:600 15px/1 "Archivo","Helvetica Neue",Arial,sans-serif;cursor:pointer;background:#fff;color:#212322}
  .tcr-slip button.yes{background:#212322;color:#fff}
  .tcr-slip button:focus-visible{outline:3px solid #FFDE17;outline-offset:2px}
  @keyframes tcrIn{from{opacity:0;transform:translateY(14px) rotate(-.6deg)}}
  @media (max-width:560px){.tcr-slip{left:10px;right:10px;bottom:10px;max-width:none}}
  .tcr-slip.tcr-bar{left:16px;right:16px;bottom:16px;max-width:none;display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 16px;
    background:#212322;background-image:none;color:#F7F3EA;border-radius:12px;transform:none;animation:tcrUp .35s ease both}
  .tcr-slip.tcr-bar:before{display:none}
  .tcr-slip.tcr-bar p{margin:0;flex:1;min-width:180px}.tcr-slip.tcr-bar a{color:#F3E2A0}
  .tcr-slip.tcr-bar button{flex:0 0 auto;min-height:40px;padding:0 18px;border-color:#F7F3EA;background:transparent;color:#F7F3EA}
  .tcr-slip.tcr-bar button.yes{background:#F7F3EA;color:#212322}
  @keyframes tcrUp{from{opacity:0;transform:translateY(14px)}}
  @media (max-width:560px){.tcr-slip.tcr-bar{left:10px;right:10px;bottom:10px}}
  @media (prefers-reduced-motion:reduce){.tcr-slip{animation:none}}`;
  function slip(html){
    if (!document.getElementById('tcr-css')) { const s = document.createElement('style'); s.id = 'tcr-css'; s.textContent = css; document.head.appendChild(s); }
    const d = document.createElement('div'); d.className = 'tcr-slip'; d.innerHTML = html; document.body.appendChild(d); return d;
  }
  function note(html, ms){ const d = slip('<p style="margin:0">' + html + '</p>'); d.style.cssText = 'top:16px;bottom:auto'; d.setAttribute('role', 'status'); setTimeout(() => d.remove(), ms); }

  function ask(){
    const d = slip(`<p>Cookies help Dani reach more women. <a href="privacy.html">Privacy</a></p>
      <div class="row"><button type="button" class="no">No thanks</button><button type="button" class="yes">Accept</button></div>`);
    d.classList.add('tcr-bar');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookie choice');
    d.querySelector('.yes').onclick = () => { set('yes'); d.remove(); load(); };
    d.querySelector('.no').onclick = () => { set('no'); queue.length = 0; d.remove(); };
  }
  // Lets a "Cookie settings" link reopen the choice: <a href="#" onclick="tcrCookies();return false">
  window.tcrCookies = () => { document.querySelectorAll('.tcr-slip').forEach(n => n.remove()); ask(); };

  const c = get();
  if (c === 'yes') load();
  else if (SHOW_COOKIE_NOTE && c !== 'no') { if (document.body) ask(); else addEventListener('DOMContentLoaded', ask); }
  // While the pop up is off, hide the footer "Cookie settings" link too.
  if (!SHOW_COOKIE_NOTE) {
    const hide = () => document.querySelectorAll('a[onclick*="tcrCookies"]').forEach(a => a.style.display = 'none');
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', hide) : hide();
  }
})();
