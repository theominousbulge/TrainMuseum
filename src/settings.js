// Loaded first of all. Decides whether this is a phone or tablet, and remembers its settings. On a computer LITE is null and nothing changes.
// To try the phone version on a computer, add ?phone=1 to the address.
const PHONE = (() => { const q = new URLSearchParams(location.search).get('phone'); return q ? q !== '0' : matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent); })();
// iPhones and iPads close a page that uses much memory, so they start on Low.
const APPLE = PHONE && /Apple/.test(navigator.vendor);
const SET = Object.assign({ picture: APPLE ? 'low' : 'medium', look: 1, meter: false }, (() => { try { return JSON.parse(localStorage.getItem('turntable-phone')) || {}; } catch (e) { return {}; } })());
const saveSettings = () => { try { localStorage.setItem('turntable-phone', JSON.stringify(SET)); } catch (e) { /* private windows forget them */ } };
// px: most screen dots drawn for each unit of the page. msaa: edge smoothing. tex: size of the painted pictures. coat: varnish on the paintwork.
const PICTURES = {
  low: { px: 1, msaa: 2, tex: .35, shadow: 1024, sharp: 2, bloom: false, reflect: false, coat: false },
  medium: { px: 1.4, msaa: 4, tex: .5, shadow: 1024, sharp: 4, bloom: true, reflect: false, coat: false },
  high: { px: 1.75, msaa: 4, tex: .7, shadow: 2048, sharp: 8, bloom: true, reflect: true, coat: true },
};
// If the last visit died while loading, it ran out of memory: use Low from now on. Leaving the page in the ordinary way clears the mark.
const loadingMark = on => { try { if (on) localStorage.setItem('turntable-loading', '1'); else localStorage.removeItem('turntable-loading'); } catch (e) { /* no memory to keep it in */ } };
if (PHONE) { try { if (localStorage.getItem('turntable-loading') && SET.picture !== 'low') { SET.picture = 'low'; saveSettings(); } } catch (e) { /* as above */ } loadingMark(true); addEventListener('pagehide', () => loadingMark(false)); }
const LITE = PHONE ? PICTURES[SET.picture] || PICTURES.medium : null;
if (PHONE) document.documentElement.classList.add('phone');
