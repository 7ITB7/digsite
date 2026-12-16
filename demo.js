/* Digsite demo mode: open index.html?demo=1 to try every tool with made-up
   sample files and canned AI answers, no archive or AI key needed.
   Nothing here is real archive data. */
(() => {
  'use strict';
  window.__DIG_DEMO = true;
  // Demo keeps its own throwaway storage so real saved cases are never touched.
  const mem = new Map([['digsite.v2', JSON.stringify({ pick: { ground: 'custom', filter: 'all', era: 'any' }, custom: 'oakhollow-club.demo' })]]);
  const fake = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), clear: () => mem.clear(), key: i => [...mem.keys()][i] || null, get length() { return mem.size; } };
  try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => fake }); } catch (e) {}
  const SITE = 'http://www.oakhollow-club.demo/';
  const files = {
    'http://www.oakhollow-club.demo/': ['19990412000000', 'text/html', `<html><head><title>Oak Hollow Model Rocket Club</title></head><body>
<h1>Oak Hollow Model Rocket Club</h1><p>Welcome! We launch every second Saturday at the old quarry.</p>
<a href="members.html">Members</a> <a href="minutes.txt">Meeting minutes</a> <a href="gallery.html">Gallery</a> <a href="http://www.guestbook.demo/sign?id=44">Sign our guestbook</a></body></html>`],
    'http://www.oakhollow-club.demo/minutes.txt': ['19990420000000', 'text/plain', `OAK HOLLOW CLUB - MINUTES, APRIL 18 1999
Present: Skyhawk, Dutch, Marla_K, the treasurer.
1. The plan for the quarry: we keep launching there. Nobody can know we never got the permit. Off the record, the county already sent one letter.
2. Dutch says the "big bird" is ready for phase two. Code name stays BLUE HERON. Do not tell the parents about the motor size.
3. Treasurer: dues money moved to the cash only box. Keep this between us until the audit.
4. If anyone finds these notes, they are a joke. Delete this file after reading.
Next meeting: the usual place, after dark.`],
    'http://www.oakhollow-club.demo/members.html': ['19990501000000', 'text/html', `<html><head><title>Members</title></head><body><h2>Members only</h2>
<p>Inner circle: Skyhawk, Dutch, Marla_K.</p><p>Initiation is one launch at night.</p><a href="secret/heron.txt">heron</a></body></html>`],
    'http://www.oakhollow-club.demo/gallery.html': ['19990415000000', 'text/html', `<html><body><h2>Gallery</h2><p>Photos from our launches. Thanks for visiting!</p></body></html>`],
    'http://www.oakhollow-club.demo/secret/heron.txt': ['19990602000000', 'text/plain', `BLUE HERON - for your eyes only
Motor: way over the limit. If the county asks, it was a smaller one.
Launch window: zero hour is 11pm on the 19th. Make it look like a meteor.
Burn after reading.`],
    'http://www.oakhollow-club.demo/news.txt': ['19990301000000', 'text/plain', 'Club news: new t-shirts are in. Ten dollars each. See Marla.'],
    'http://www.oakhollow-club.demo/story.txt': ['19990302000000', 'text/plain', 'Chapter 3. The secret society met in the tower. "The plan is set," said the Elder. "No one can know." Our hero hid behind the curtain. To be continued in chapter 4!'],
  };
  const versions = {
    'http://www.oakhollow-club.demo/members.html': [
      ['19990501000000', `<html><body><h2>Members only</h2><p>Inner circle: Skyhawk, Dutch, Marla_K.</p><p>Initiation is one launch at night.</p><p>The quarry is closed to the public, so park behind the gate where nobody sees the cars.</p><p>Treasurer holds the cash only box.</p></body></html>`],
      ['19990801000000', `<html><body><h2>Members only</h2><p>Inner circle: Skyhawk, Dutch, Marla_K.</p><p>Initiation is one launch at night.</p><p>Treasurer holds the cash only box.</p></body></html>`],
      ['20000110000000', `<html><body><h2>Members</h2><p>We are a family-friendly club. All launches follow county rules.</p></body></html>`],
    ],
  };
  const enc = s => new TextEncoder().encode(s);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
  function cdx(q) {
    const url = (q.get('url') || '').replace(/^https?:\/\//, '').replace(/^www\./, '');
    if (q.get('collapse') === 'digest') {
      const key = Object.keys(versions).find(k => k.replace(/^https?:\/\/(www\.)?/, '') === url);
      const v = key ? versions[key] : (files['http://www.' + url] || files['http://' + url]) ? [[(files['http://www.' + url] || files['http://' + url])[0]]] : [];
      return [['timestamp', 'digest', 'length'], ...v.map((x, i) => [x[0], 'D' + i, '900'])];
    }
    const rows = [['timestamp', 'original', 'mimetype', 'length']];
    for (const [u, [ts, mime, body]] of Object.entries(files)) {
      const k = u.replace(/^https?:\/\/(www\.)?/, '');
      if (k.startsWith(url) || url.startsWith('oakhollow-club.demo') && k.startsWith('oakhollow-club.demo')) rows.push([ts, u, mime, String(body.length)]);
    }
    return rows;
  }
  function raw(ts, orig) {
    const v = versions[orig] && versions[orig].find(x => x[0] === ts);
    if (v) return new Response(enc(v[1]), { status: 200, headers: { 'content-type': 'text/html' } });
    const f = files[orig];
    if (!f) return new Response('not found', { status: 404 });
    return new Response(enc(f[2]), { status: 200, headers: { 'content-type': f[1] } });
  }
  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = async (input, init) => {
    const u = String(input && input.url || input);
    await new Promise(r => setTimeout(r, 120));
    if (u.includes('/cdx/search/cdx?')) return json(cdx(new URL(u).searchParams));
    if (u.includes('digsite-relay?')) {
      const q = new URL(u).searchParams;
      if (q.get('mode') === 'cdx') return json(cdx(q));
      return raw(q.get('ts'), q.get('url'));
    }
    const m = u.match(/web\.archive\.org\/web\/(\d+)id_\/(.*)$/);
    if (m) return raw(m[1], m[2]);
    if (u.includes('openrouter.ai/api/v1/models')) return json({ data: [{ id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash (demo)', context_length: 1000000, pricing: { prompt: '0.0000003', completion: '0.0000025' }, architecture: { input_modalities: ['text'] } }] });
    if (realFetch) return realFetch(input, init);
    throw new TypeError('offline');
  };
  const pickNums = (text, re) => { const m = text.match(re); return m ? m[1] : ''; };
  window.__DIG_DEMO_AI = async (task, prompt) => {
    await new Promise(r => setTimeout(r, 400));
    const cost = 0.0004;
    if (task === 'sweep') {
      const items = JSON.parse(prompt.slice(prompt.indexOf('FILES:') + 6));
      return { cost, model: 'demo', data: { items: items.map(it => /story/.test(it.path) ? { i: it.i, verdict: 'fiction', sinister: 1, coded: [], note: 'A chapter of a made-up story, not real planning.' }
        : /news/.test(it.path) ? { i: it.i, verdict: 'real', sinister: 0, coded: [], note: 'Ordinary club news about t-shirts.' }
        : /gallery/.test(it.path) ? { i: it.i, verdict: 'real', sinister: 0, coded: [], note: 'Photo page with nothing of note.' }
        : { i: it.i, verdict: 'real', sinister: 7, coded: ['big bird → an oversized rocket', 'BLUE HERON → code name for that launch'], note: 'Club members hiding a missing permit and an illegal motor from parents and the county.' }) } };
    }
    if (task === 'plan') return { cost, model: 'demo', data: { target: null, custom_site: 'oakhollow-club.demo', files: 'all', era: 'e1', themes: ['secrecy', 'plans', 'money'], words: ['permit', 'county'], url_word: '', why: 'Searching the sample club site for files about the permit they hid, 1996 to 1999.' } };
    if (task === 'brief') return { cost, model: 'demo', data: { headline: 'Rocket club minutes admitting they launch without a permit', verdict: 'real', confidence: 72,
      summary: 'Minutes of a small model rocket club. Members agree to keep launching at a quarry without a permit, hide an oversized motor from parents, and move dues into a cash box before an audit.',
      whats_going_on: 'An unpermitted launch site, an over-limit motor under the code name BLUE HERON, and club money kept off the books.',
      coded: [{ phrase: 'big bird', meaning: 'probably the oversized rocket' }, { phrase: 'BLUE HERON', meaning: 'code name for the over-limit launch' }, { phrase: 'the usual place', meaning: 'the quarry' }],
      red_flags: ['Specific dates and a county letter', 'Money moved before an audit'], doubts: ['The last line calls it a joke', 'Small hobby club, low stakes'],
      background: 'General knowledge: high-power rocket motors have needed permits in many places since the 1990s.',
      dig_next: [{ link: 2, search_word: null, why: 'members page names the inner circle' }, { link: null, search_word: 'heron', why: 'the code name may be a file name' }] } };
    if (task === 'scrub') return { cost, model: 'demo', data: { headline: 'The members page dropped the hidden parking spot', what_changed: 'A line telling members to park behind the gate where nobody sees the cars was removed. Later the whole page was rewritten as family-friendly.',
      hidden: 'Instructions that showed the club used a closed quarry on purpose.', significance: 'medium', why: 'The removal lines up with the county letter in the minutes.', notable: ['The quarry is closed to the public, so park behind the gate where nobody sees the cars.'] } };
    if (task === 'trail') {
      const lines = prompt.split('\n').filter(l => /^\d+\. \[/.test(l));
      const pick = lines.map((l, i) => ({ n: +l.split('.')[0], l })).filter(x => /heron|minutes|members/.test(x.l)).slice(0, 3);
      return { cost, model: 'demo', data: { picks: (pick.length ? pick : [{ n: 1 }]).map(p => ({ n: p.n, why: 'mentions the code name or the inner circle' })) } };
    }
    if (task === 'dots') return { cost, model: 'demo', data: { threads: [{ title: 'BLUE HERON', cases: [1, 2], story: 'The minutes name the launch, and the heron file gives its time and the plan to pass it off as a meteor.' }], timeline: 'April minutes, June launch file, then the members page was cleaned up by 2000.', next: ['oakhollow-club.demo, files named "audit"'], unrelated: [] } };
    return { cost, model: 'demo', data: { ok: true, hello: 'happy digging, demo hunter' } };
  };
})();
