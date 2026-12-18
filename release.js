'use strict';

// Keep this entry point stateless. Only Locker may collect or accept a signature.
function singleVideo(input) {
  const s = input.trim();
  const valid = id => /^[a-zA-Z0-9_-]{11}$/.test(id || '');
  if (valid(s)) return s;
  if (!s || s.startsWith('/') || s.length > 2048 || /[\s\\]/.test(s)) return '';
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); }
  catch { return ''; }
  if (u.username || u.password || u.port || !['http:', 'https:'].includes(u.protocol)) return '';
  const path = u.pathname.replace(/\/$/, '');
  const ids = u.searchParams.getAll('v');
  if (ids.length > 1) return '';
  if (['youtu.be', 'www.youtu.be'].includes(u.hostname)) {
    return !ids.length && valid(path.slice(1)) ? path.slice(1) : '';
  }
  if (!['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)) return '';
  if (path === '/watch') return valid(ids[0]) ? ids[0] : '';
  const match = /^\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{11})$/.exec(path);
  return match && !ids.length ? match[1] : '';
}

if (typeof module !== 'undefined') module.exports = {singleVideo};
if (typeof document !== 'undefined') {
  const form = document.getElementById('handoff');
  const input = document.getElementById('video');
  const error = document.getElementById('error');
  const more = document.getElementById('more');
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    error.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const id = singleVideo(input.value);
    if (!id) {
      input.setAttribute('aria-invalid','true');
      error.textContent = 'Enter one YouTube video link or its 11-character ID. Use the full form below for a channel or several videos.';
      input.focus();
      return;
    }
    location.assign('https://claudia.locker/release.html#video=' + id);
  });
  more.textContent = 'Several videos or a whole channel? Open the full form ↗';
  form.hidden = false;
}
