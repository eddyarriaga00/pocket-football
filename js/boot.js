/* PocketFootball: the last script on the page. It starts the game. It is a file of its own, and not a few lines
   in index.html, so the page's content security policy can refuse every script that is written into the page. */
PG.boot();
/* offline play: only on the real site, never on a local test server */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
