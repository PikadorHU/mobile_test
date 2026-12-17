// Mielőtt kijön – robotjátékosok. Használat: node tools/mielott-sim.mjs [futások]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../mielott.src.html', import.meta.url), 'utf8');
const code = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const N = +process.argv[2] || 300;
function load() { const ctx = { module: { exports: {} }, console }; vm.createContext(ctx); vm.runInContext(code, ctx); return ctx.module.exports; }
const E = load();
// stratégiák: minden hónapban kiosztják a feladatot; döntéseknél egy választási szabály
const STRATS = {
  gondos: { // szikra 35 alatt élet, a szálakat végigviszi, a pénzre figyel
    plan(S, p) { if (p.spark < 38 && p.beat < 3) return 'life'; if (p.spark < 25) return 'life';
      if (p.id === 'kris') return 'gig'; if (S.cash < E.burn() * 1.6 && p.id !== 'dani') return 'gig';
      if (p.id === 'dani' && S.polish < S.content - 8) return 'polish'; if (p.id === 'zsofi' && S.polish < S.content - 20) return 'polish';
      return S.content >= 100 ? 'polish' : 'build'; },
    pick(o) { return 0; } },
  hajcsar: { // termelés mindenáron, életet nem ad
    plan(S, p) { if (p.id === 'kris') return 'gig'; if (S.cash < E.burn() && p.id !== 'dani') return 'gig'; if (S.content >= 100) return 'polish'; return p.spark > 30 ? 'crunch' : 'build'; },
    pick(o) { return o.length - 1 > 0 && o[1].sp < 0 ? 1 : 0; } },
  ember: { // mindenkinek sok élet, keveset termel
    plan(S, p) { if (p.beat < 3 && S.m % 3 === (['zsofi','dani','marci','lili','kris'].indexOf(p.id) % 3)) return 'life';
      if (p.id === 'kris' || S.cash < E.burn() * 1.5) return 'gig'; return S.polish < S.content - 15 ? 'polish' : 'build'; },
    pick(o) { return 0; } },
};
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(q * (s.length - 1))]; };
for (const [name, st] of Object.entries(STRATS)) {
  const out = [];
  for (let i = 0; i < N; i++) {
    E.newGame(1000 + i * 7919); let S = E.S; S.queue = [];
    let guard = 0, res = null;
    while (!res && guard++ < 20) {
      for (const p of S.people) if (!p.gone && !p.away) p.job = st.plan(S, p);
      E.endMonth();
      while (S.queue.length) {
        const q = S.queue.shift();
        if (q.k === 'beat') { const p = S.people.find(x => x.id === q.id); const B = E.ARCS[q.id][p.beat]; p.beat++; E.fx(B.o[st.pick(B.o)], q.id); }
        else if (q.k === 'ev') { const ev = E.EVENTS.find(e => e.id === q.id); let k = st.pick(ev.o); if (ev.id === 'kiado') k = name === 'hajcsar' ? 0 : 1; if (ev.id === 'gyujtes') k = S.content >= 20 ? 0 : 1; if (ev.id === 'utolso') k = name === 'hajcsar' ? 0 : 1; if (ev.id === 'ajanlat') k = 1; E.fx(ev.o[Math.min(k, ev.o.length - 1)], ev.who); }
        else if (q.k === 'closed') { res = E.launch(true); break; }
        else if (q.k === 'launch') { res = E.launch(false); break; }
      }
      for (const m of [...S.mems]) E.weave(m);
    }
    out.push({ ...res, stay: E.active().length, rooms: S.rooms.length, content: S.content, polish: S.polish });
  }
  const f = k => `${pct(out.map(o => o[k]), .1)}/${pct(out.map(o => o[k]), .5)}/${pct(out.map(o => o[k]), .9)}`;
  console.log(`${name.padEnd(8)} bezárt ${Math.round(100 * out.filter(o => o.early).length / N)}% · túlél ${Math.round(100 * out.filter(o => o.lives).length / N)}% · kritika ${f('critic')} · lélek ${f('soul')} · marad ${f('stay')} · szoba ${f('rooms')} · tartalom ${f('content')} · csiszolás ${f('polish')} · bevétel(M) ${pct(out.map(o => o.revenue / 1e6), .5).toFixed(1)}`);
}
