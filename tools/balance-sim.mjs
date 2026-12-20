// Balansz-szimulátor: botok játszanak sok seeddel, statisztikát ad.
// Használat: node sim.mjs [engine.js|manager.html] [futások száma] [stratégia...]
import fs from 'fs';
import vm from 'vm';

export function loadEngine(file) {
  let code = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    const m = code.match(/<script id="engine">([\s\S]*?)<\/script>/);
    if (!m) throw new Error('Nem található <script id="engine"> blokk');
    code = m[1];
  }
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.TycoonEngine;
}

export const STRATS = {
  passive:  { kind: 'passive' },
  agency:   { kind: 'smart', product: false, fund: false, slack: 1.1, cashMonths: 4, restAt: 70, maintAt: 30, prodShare: 0, loans: true },
  product:  { kind: 'smart', product: true, fund: false, slack: 1.0, cashMonths: 4, restAt: 70, maintAt: 30, prodShare: 0.5, mkt: true, loans: true },
  vc:       { kind: 'smart', product: true, fund: true, slack: 1.0, cashMonths: 3, restAt: 70, maintAt: 30, prodShare: 0.6, mkt: true, loans: true, exitMin: 4e6, expand: true },
  serial:   { kind: 'smart', product: true, fund: true, slack: 1.0, cashMonths: 3, restAt: 70, maintAt: 30, prodShare: 0.6, mkt: true, loans: true, exitMin: 4e6, expand: true, next: true },
  reckless: { kind: 'reckless' },
  // jutalmazó változatok: ugyanaz a stratégia + reward politika
  //   fair:  piaci bérre emel, aki 90% alatt van; bónusz friss siker után a stresszeseknek
  //   bonus: csak bónuszt ad (friss siker után vagy 60% stressz fölött), emelést nem
  //   max:   mindenkit piaci bérre emel, és minden friss siker után 1 havi bónusz
  'agency+r': { kind: 'smart', product: false, fund: false, slack: 1.1, cashMonths: 4, restAt: 70, maintAt: 30, prodShare: 0, loans: true, reward: 'fair' },
  'product+r': { kind: 'smart', product: true, fund: false, slack: 1.0, cashMonths: 4, restAt: 70, maintAt: 30, prodShare: 0.5, mkt: true, loans: true, reward: 'fair' },
  'product+b': { kind: 'smart', product: true, fund: false, slack: 1.0, cashMonths: 4, restAt: 70, maintAt: 30, prodShare: 0.5, mkt: true, loans: true, reward: 'bonus' },
  'vc+r':     { kind: 'smart', product: true, fund: true, slack: 1.0, cashMonths: 3, restAt: 70, maintAt: 30, prodShare: 0.6, mkt: true, loans: true, exitMin: 4e6, expand: true, reward: 'fair' },
  'vc+max':   { kind: 'smart', product: true, fund: true, slack: 1.0, cashMonths: 3, restAt: 70, maintAt: 30, prodShare: 0.6, mkt: true, loans: true, exitMin: 4e6, expand: true, reward: 'max' }
};

// Jutalmazás: csak akkor költ, ha a tartalék (cashMonths+1 havi kiadás) megmarad
function rewardTurn(E, S, cfg, T) {
  if (!E.reward || S.over) return;
  const pol = cfg.reward, spare = () => S.cash - E.burn(S) * (cfg.cashMonths + 1);
  for (const p of S.people) {
    if (p.founder) continue;
    const win = p.win != null && S.month - p.win <= 1;
    if (pol !== 'bonus' && !E.raiseWhy(S, p) && E.payGap(S, p) < (pol === 'max' ? 1 : 0.9)) {
      const R = E.rewardFx(S, p.id, 'market');
      if (R && !R.none && spare() > R.add * 12 && E.reward(S, p.id, 'market').ok) { T.raises++; T.dec++; continue; }
    }
    const wantB = pol === 'max' ? win : pol === 'bonus' ? (win || p.stress >= 60) : (win && p.stress >= 45);
    if (wantB) {
      const k = pol === 'max' || win ? 'b1' : 'b05', R = E.rewardFx(S, p.id, k);
      if (R && !R.rep && spare() > R.cash && E.reward(S, p.id, k).ok) { T.bonuses++; T.bonusCash += R.cash; T.dec++; }
    }
  }
}


function evalFx(E, S, fx, ctx, cfg) {
  if (!fx) return 0;
  let v = 0;
  const n = S.people.length, V = E.valuation(S);
  const live = E.live(S), mrr = live ? S.product.mrr : 0;
  if (fx.cash) v += fx.cash * (S.cash + fx.cash < 0 ? 3 : 1);
  if (fx.rep) v += fx.rep * 1500;
  if (fx.debt) v -= fx.debt * 400;
  if (fx.dilute) v -= fx.dilute * Math.max(V.total, 150000) * 1.2;
  if (fx.stressAll) v -= fx.stressAll * 150 * n;
  if (fx.stressTeam) v -= fx.stressTeam * 150 * (n - 1);
  if (fx.stressFounder) v -= fx.stressFounder * 250;
  if (fx.stressP) v -= fx.stressP * 150;
  if (fx.salaryP) v -= fx.salaryP * 12;
  if (fx.loyalP) v += 2500;
  if (fx.quitP) { const p = E.person(S, ctx.pid); v -= p ? p.skill * 7000 : 0; }
  if (fx.sickP) v -= 2500;
  if (fx.xpP) v += 1500;
  if (fx.work) v -= fx.work * 260;
  if (fx.pay) v += fx.pay;
  if (fx.payCut) v -= fx.payCut;
  if (fx.deadline) v += 2500;
  if (fx.progressP) v += fx.progressP * 330;
  if (fx.users && live) v += fx.users * mrr * 40;
  if (fx.quality && live) v += fx.quality * Math.max(200, mrr * 0.8);
  if (fx.progress) v += fx.progress * 300;
  if (fx.priceMult && live) v += (fx.priceMult - 1) * mrr * 40;
  if (fx.hire) v += 2500;
  if (fx.offer) v += 8000;
  if (fx.founderRest) v += (E.founder(S).stress - 55) * 250;
  if (fx.slow) v -= 3000;
  if (fx.goodCands) v += 1500;
  if (fx.loan) v += S.cash < 0 ? 40000 : -4000;
  if (fx.fundBlock) v -= 3000;
  if (fx.flag === 'hype') v += 5000;
  if (fx.flag === 'remote') v += 4000;
  if (fx.exit) { const left = (E.MONTHS - S.month) / 12; v += fx.exit * S.equity - V.share * (1 + left * 0.9) - (cfg.exitMin ? 0 : 0); if (cfg.exitMin && fx.exit * S.equity >= cfg.exitMin) v += 1e7; }
  if (fx.later) { const L = fx.later; v += 0.85 * (L.risk ? L.risk.p * evalFx(E, S, L.risk.win, ctx, cfg) + (1 - L.risk.p) * evalFx(E, S, L.risk.lose, ctx, cfg) : evalFx(E, S, L.fx, ctx, cfg)); }
  return v;
}
function botEvent(E, S, cfg) {
  if (!S.event) return;
  const ev = E.EVENTS.find(e => e.id === S.event.id);
  const chs = ev.choices(S, S.event.ctx);
  if (cfg.kind !== 'smart') { E.choose(S, 0); return; }
  let best = 0, bv = -Infinity;
  chs.forEach((c, i) => {
    const v = c.risk ? c.risk.p * evalFx(E, S, c.risk.win, S.event.ctx, cfg) + (1 - c.risk.p) * evalFx(E, S, c.risk.lose, S.event.ctx, cfg) : evalFx(E, S, c.fx, S.event.ctx, cfg);
    if (v > bv) { bv = v; best = i; }
  });
  E.choose(S, best);
}
const power = (E, p) => p.skill * 4 * E.TRAITS[p.trait].work;
function committed(S) { return S.projects.reduce((a, pr) => a + (pr.work - pr.done) / Math.max(1, pr.deadline - S.month + 1), 0); }

function smartTurn(E, S, cfg, T) {
  botEvent(E, S, cfg);
  if (S.over) return;
  if (!S.autoRest) { E.setAutoRest(S, true); T.dec++; }
  const F = E.founder(S);
  const ideaScore = I => (I.market * I.price) / I.need / (1 + I.churn * 10) * (S.fitBase && S.known && S.known[I.key] ? S.fitBase[I.key] : 1) * (E.hot && E.hot(S, I) ? 1.3 : 1);
  // saját termék
  if (cfg.product && !S.product && E.canStartProduct(S).ok && S.cash > 9000) {
    const best = E.productIdeas(S).slice().sort((a, b) => ideaScore(b) - ideaScore(a))[0];
    E.startProduct(S, best.key); T.dec++;
  }
  // pivot, ha nincs piaci illeszkedés
  if (cfg.product && E.live(S) && S.product.fit < 0.7 && S.month - S.product.launched >= 2 && S.month <= 24 && E.canPivot(S).ok && S.cash > 8000) {
    const best = E.pivotIdeas(S).slice().sort((a, b) => ideaScore(b) - ideaScore(a))[0];
    E.pivot(S, best.key); T.dec++; T.pivots = (T.pivots || 0) + 1;
  }
  // következő termék: fél év élés után előre fejleszti az utódot, és vált, ha a régi hanyatlik vagy az új trendi
  if (cfg.next && E.canStartNext && E.canStartNext(S).ok && S.month - S.product.launched >= 6 && S.month <= E.months(S) - 12) {
    const best = E.productIdeas(S).slice().sort((a, b) => ideaScore(b) - ideaScore(a))[0];
    if (S.cash > E.startCost(S, best) + E.burn(S) * 5) { E.startNext(S, best.key); T.dec++; }
  }
  if (cfg.next && S.next && E.nextReady(S) && E.canSellProduct(S).ok) {
    const old = E.idea(S.product.key), nw = E.idea(S.next.key);
    if ((E.lifeMult && E.lifeMult(S) < 0.9) || S.product.fit < 0.8 || (E.hot(S, nw) && !E.hot(S, old) && nw.kind !== old.kind)) { E.sellProduct(S); T.dec++; T.sold = (T.sold || 0) + 1; }
  }
  // szerepek (stabil sorrend: a régebbiek maradnak a helyükön)
  const ppl = S.people.slice().sort((a, b) => a.id - b.id);
  const nonF = ppl.filter(p => !p.founder);
  const supNeed = S.retainers.reduce((a, r) => a + r.need, 0);
  const nMaint = S.people.length >= 3 ? (S.debt > 55 ? 2 : S.debt > cfg.maintAt ? 1 : 0) + Math.ceil(supNeed / 11) : 0;
  // pályacél: ha zászlóshajó kell és épp fut egy, arra kerül a csapat, a termékre legfeljebb 1 ember jut
  const flagRun = E.LV && E.LV(S).flagGoal && (S.stats.flagship || 0) < E.LV(S).flagGoal.need && S.projects.some(pr => pr.flag);
  const role = new Map();
  if (cfg.fund && E.canFund(S) && F.assign !== 'rest') role.set(F, 'fund');
  else if (F.trait === 'uzleti' && S.people.length >= 3) role.set(F, 'sales');
  else if (S.offers.length < 2 && S.people.length >= 3 && !(S.product && S.people.length < 4)) role.set(F, 'sales');
  const maintC = nonF.filter(p => !role.has(p)).sort((a, b) => (b.trait === 'precis') - (a.trait === 'precis') || (b.assign === 'maint') - (a.assign === 'maint') || a.skill - b.skill);
  for (let k = 0; k < nMaint && maintC[k]; k++) role.set(maintC[k], 'maint');
  // termékre a karbantartás után megmaradt emberek egy része jut; ha fogy a pénz és a termék nem tartja el a céget, legfeljebb 1 ember
  const freeN = ppl.filter(p => !role.has(p)).length, broke = E.mrr(S) < E.burn(S) * 0.6 && S.cash < E.burn(S) * 6;
  const prodN = S.product ? (flagRun ? (E.live(S) ? 0 : 1) : broke ? 1 : Math.max(1, Math.round(freeN * cfg.prodShare))) : 0;
  const prodC = ppl.filter(p => !role.has(p)).sort((a, b) => (b.assign === 'product') - (a.assign === 'product') || b.skill - a.skill);
  for (let k = 0; k < prodN && prodC[k]; k++) role.set(prodC[k], 'product');
  if (S.next && !E.nextReady(S)) { const nc = ppl.filter(p => !p.founder && (!role.has(p) || role.get(p) === 'product')).sort((a, b) => (b.assign === 'next') - (a.assign === 'next') || a.skill - b.skill); for (let k = 0; k < Math.max(1, Math.round(S.people.length / 5)) && nc[k]; k++) role.set(nc[k], 'next'); }
  const before = S.people.map(p => p.assign).join();
  for (const p of ppl) {
    const r = role.get(p);
    if (r) { if (p.assign !== r) E.assign(S, p.id, r); continue; }
    if (p.assign === 'maint' || p.assign === 'product' || p.assign === 'next' || p.assign === 'sales' || p.assign === 'fund' || p.assign === 'rest' || E.where(S, p) === 'bench') p.assign = 'bench';
  }
  // ajánlatok: kapacitás = az ügyfélmunkára szánt emberek ereje
  const clientCap = () => S.people.filter(p => !role.has(p)).reduce((a, p) => a + power(E, p), 0) * 0.85 * (1 - S.debt / 250);
  for (const o of S.offers.slice().sort((a, b) => b.tier - a.tier || b.pay / b.work - a.pay / a.work)) {
    if (o.kind === 'support') { if (S.people.length >= 3) { E.accept(S, o.id); T.dec++; } continue; }
    if (o.tag === 'risky' && S.cash < 15000) continue;
    const FG = E.LV && E.LV(S).flagGoal, needGiga = FG && o.flag && (S.stats.flagship || 0) < FG.need && !S.projects.some(pr => pr.flag);
    if (needGiga || committed(S) + o.work / o.months <= clientCap() * cfg.slack) { E.accept(S, o.id); T.dec++; }
  }
  // felvétel
  const load = committed(S) / Math.max(1, clientCap());
  const wantMore = load > 0.7 || S.offers.length >= 2 || (S.product && S.people.length < 3) || (E.live(S) && S.cash > E.burn(S) * 8);
  for (let k = 0; k < 2 && wantMore && S.people.length < E.cap(S); k++) {
    const c = S.candidates.slice().filter(c => c.trait !== 'sales').sort((a, b) => power(E, b) / b.salary - power(E, a) / a.salary)[0];
    if (!c || S.cash < E.hireFee(c) + (E.burn(S) + c.salary) * cfg.cashMonths) break;
    E.hire(S, c.id); T.dec++;
  }
  // üzemeltetés: saját szerver, ha kiváltja a felhőt; adatközpont, ha a számla nagy
  if (E.hosting && !process.env.NOINFRA) {
    const H = E.hosting(S), sv = E.canBuyServer(S), dc = E.canBuyDC(S);
    if (dc.ok && H.cost > 3000 && S.cash > dc.cost + E.burn(S) * 6) { E.buyDC(S); T.dec++; }
    else if (sv.ok && H.cloudPacks >= E.INFRA.server.cap && S.cash > sv.cost + E.burn(S) * 5) { E.buyServer(S); T.dec++; }
  }
  // adatvédelmi hatóság: átvilágítás az ellenőrzés előtt
  if (E.regOn && E.regOn(S) && !process.env.NOREG) { const RG = E.LV(S).reg; if (S.reg + E.regGain(S).total * (S.regNext - S.month + 1) < RG.pass && S.regNext - S.month <= 2 && E.canRegAudit(S).ok && S.cash > E.regAuditCost(S) + E.burn(S) * 2) { E.regAudit(S); T.dec++; } }
  // pályánként feloldódó lehetőségek
  if (E.feat && !process.env.NOFEAT) {
    if (E.canPrepay(S).ok && S.cash > E.prepayAmount(S) + E.burn(S) * 6) { E.prepay(S); T.dec++; }
    const avgSt = S.people.reduce((a, p) => a + p.stress, 0) / S.people.length;
    if (E.canTeamBuild(S).ok && avgSt > 40 && S.cash > E.teamCost(S) + E.burn(S) * 5) { E.teamBuild(S); T.dec++; }
    if (E.feat(S, 'qa') && !S.qa && E.live(S) && S.cash > E.burn(S) * 8) { E.setOutsource(S, 'qa', true); T.dec++; }
    if (E.feat(S, 'support') && !S.support && E.live(S) && E.mrr(S) > 20000 && S.cash > E.burn(S) * 8) { E.setOutsource(S, 'support', true); T.dec++; }
    if (S.qa && S.cash < E.burn(S) * 3) E.setOutsource(S, 'qa', false);
    if (S.support && S.cash < E.burn(S) * 3) E.setOutsource(S, 'support', false);
    for (const t of E.acqTargets(S)) if (S.cash > t.price + E.burn(S) * 6) { const room = E.cap(S) - S.people.length; E.buyCompany(S, t.id, t.ppl.filter(p => p.skill >= 3).slice(0, Math.max(0, room)).map(p => p.id)); T.dec++; break; }
  }
  // irodafejlesztések, ha bőven van tartalék
  if (E.upgradeList && !process.env.NOUPG) for (const u of E.upgradeList(S)) if (u.ok && S.cash > u.price + (E.burn(S) + u.upkeep) * 6) { E.buyUpgrade(S, u.key); T.dec++; }
  // 2. pályától: gépcsere, piackutatás, arculatváltás
  if (E.LEVELS) {
  if (S.gear != null && S.gear >= 24 && S.cash > E.gearCost(S) + E.burn(S) * 4) { E.replaceGear(S); T.dec++; }
  if (cfg.product && E.canResearch(S).ok && ((S.ideas && !S.product) || (E.live(S) && S.month - (S.tunedAt || -99) >= 6)) && S.cash > E.researchCost(S) + E.burn(S) * 5 && !(S.research && S.month - S.research.month < 6)) { E.research(S); T.dec++; }
  if (cfg.product && E.canRebrand(S).ok && S.cash > E.rebrandCost(S) + E.burn(S) * 5) { E.rebrand(S); T.dec++; }
  if (E.canRenew && E.canRenew(S).ok && E.lifeMult(S) < 0.95 && S.cash > E.renewCost(S) + E.burn(S) * 4) { E.renew(S); T.dec++; }
  if (E.canIPO && E.canIPO(S).ok && (S.month >= E.months(S) - 3 || E.ipoValue(S) * S.equity > 2.5e7)) { E.ipo(S); return; }
  }
  // terjeszkedés
  if (cfg.expand && E.canExpand(S).ok && S.cash > E.EXPAND.cost + E.burn(S) * 6) { E.expand(S); T.dec++; }
  // iroda
  if (S.people.length >= E.cap(S) && E.officeReq(S).ok && S.cash > E.OFFICES[S.office + 1].move + (E.burn(S) + E.OFFICES[S.office + 1].rent) * 5) { E.moveOffice(S); T.dec++; }
  for (const p of S.people) if (p.assign === 'bench') E.autoAssign(S, p);
  if (S.people.map(p => p.assign).join() !== before) T.dec++;
  // marketing
  if (cfg.mkt && E.live(S)) {
    let lvl = 0;
    for (let l = 1; l < E.MARKETING.length; l++) if (S.cash - E.burn(S) * 3 > E.MARKETING[l] * 6) lvl = l;
    if (lvl !== S.marketing) { E.setMarketing(S, lvl); T.dec++; }
  } else if (!cfg.mkt && S.cash > 60000 && S.rep < 70) { if (S.marketing !== 1) E.setMarketing(S, 1); }
  else if (S.marketing && S.cash < E.burn(S) * 3) E.setMarketing(S, 0);
  // hajtás, ha csúszna valami
  const fc = E.forecast(S);
  const risky = Object.values(fc.proj).some(x => x.status === 'risk' || x.status === 'late');
  const avgStress = S.people.reduce((a, p) => a + p.stress, 0) / S.people.length;
  if (risky && avgStress < 40) { E.setCrunch(S, true); T.dec++; }
  // hitel
  if (cfg.loans && !S.loan && fc.cashEnd < E.burn(S) * 0.5) {
    const L = E.loanOptions(S).filter(l => l.ok).pop();
    if (L) { E.takeLoan(S, L.key); T.dec++; T.loans++; }
  }
}
function passiveTurn(E, S, cfg, T) {
  botEvent(E, S, cfg);
  if (S.over) return;
  if (S.projects.length < 2 && S.offers.length) { E.accept(S, S.offers[0].id); T.dec++; }
}
function recklessTurn(E, S, cfg, T) {
  botEvent(E, S, cfg);
  if (S.over) return;
  for (const o of [...S.offers]) { E.accept(S, o.id); T.dec++; }
  while (S.people.length < E.cap(S) && S.candidates.length && S.cash > E.hireFee(S.candidates[0])) { E.hire(S, S.candidates[0].id); T.dec++; }
  if (E.officeReq(S).ok) E.moveOffice(S);
  for (const p of S.people) if (p.assign === 'bench' || p.assign === 'rest') E.autoAssign(S, p);
  E.setCrunch(S, true);
}

export function runGame(E, strat, seed, opts = {}) {
  const cfg = STRATS[strat];
  const S = E.newGame({ seed, founder: opts.founder, level: opts.level, endless: opts.level === 'endless', city: opts.city });
  const T = { dec: 0, turns: 0, idle: 0, loans: 0, events: {}, raises: 0, bonuses: 0, bonusCash: 0 };
  while (!S.over) {
    const d0 = T.dec;
    if (S.event) T.events[S.event.id] = (T.events[S.event.id] || 0) + 1;
    if (cfg.kind === 'smart') { smartTurn(E, S, cfg, T); if (cfg.reward) rewardTurn(E, S, cfg, T); }
    else if (cfg.kind === 'passive') passiveTurn(E, S, cfg, T);
    else recklessTurn(E, S, cfg, T);
    if (S.over) break;
    if (opts.stopAt && S.month >= opts.stopAt) break;
    if (T.dec === d0) T.idle++;
    T.turns++;
    E.endMonth(S);
    if (opts.trace) opts.trace(S);
  }
  return { S, T };
}

function pct(a, p) { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; }
function fmtK(n) { return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); }

export function report(E, strat, N, opts = {}) {
  const res = [];
  const evc = {};
  const goalAt = {};
  for (let i = 0; i < N; i++) {
    const { S, T } = runGame(E, strat, 7000 + i * 13, opts);
    for (const k in T.events) evc[k] = (evc[k] || 0) + T.events[k];
    for (const g in S.goals) { goalAt[g] = goalAt[g] || []; goalAt[g].push(S.goals[g]); }
    res.push({ city: S.lvx && S.lvx.city, stars: S.over.stars, over: S.over.reason, score: S.over.score, month: S.over.month, mrr: S.stats.peakMrr, team: S.people.length, quit: S.stats.quit, inc: S.stats.incidents, deliv: S.stats.delivered, late: S.stats.cancelled, eq: S.equity, idle: T.idle / Math.max(1, T.turns), product: !!S.product, live: E.live(S), loans: T.loans, ach: S.over.ach.length, val: S.over.val.total, pivots: S.stats.pivots, fit: S.product && S.product.fit || 0, fa: S.stats.flagAcc || 0, fd: S.stats.flagship || 0, ff: S.stats.flagFail || 0, pa: S.stats.paidAway || 0, raises: T.raises, bonuses: T.bonuses, bcash: T.bonusCash, loy: S.people.filter(p => !p.founder).reduce((a, p, _, A) => a + (p.loy != null ? p.loy : 20) / A.length, 0) });
  }
  const by = r => res.filter(x => x.over === r).length / N * 100;
  const sc = res.map(r => r.score);
  const bk = res.filter(r => r.over === 'bankrupt');
  const avg = k => res.reduce((a, r) => a + r[k], 0) / N;
  console.log(`${strat.padEnd(9)} csőd ${by('bankrupt').toFixed(0).padStart(3)}% (átl. ${bk.length ? Math.round(bk.reduce((a, r) => a + r.month, 0) / bk.length) : '-'}. hó) · exit ${by('exit').toFixed(0).padStart(2)}% · pont p10/p50/p90 ${fmtK(pct(sc, .1))}/${fmtK(pct(sc, .5))}/${fmtK(pct(sc, .9))} · átl ${fmtK(avg('score'))} · MRR ${fmtK(avg('mrr'))} · élő termék ${(res.filter(r => r.live).length / N * 100).toFixed(0)}% · csapat ${avg('team').toFixed(1)} · felmondás ${avg('quit').toFixed(1)} · hiba ${avg('inc').toFixed(1)} · szállít ${avg('deliv').toFixed(1)} · bukott ${avg('late').toFixed(1)} · tulaj ${(avg('eq') * 100).toFixed(0)}% · pivot ${avg('pivots').toFixed(2)} · üres kör ${(avg('idle') * 100).toFixed(0)}% · zászlóshajó elvállalt/kész/bukott ${avg('fa').toFixed(2)}/${avg('fd').toFixed(2)}/${avg('ff').toFixed(2)}${STRATS[strat].reward ? ` · emelés ${avg('raises').toFixed(1)} · bónusz ${avg('bonuses').toFixed(1)} (${fmtK(avg('bcash'))})` : ''} · bérmiatti felm. ${avg("pa").toFixed(1)} · átl. hűség ${avg("loy").toFixed(0)}%`);
  if (opts.goals) console.log('   célok (hónap, elérési arány):', E.GOALS.map(g => goalAt[g.id] ? `${g.id} ${Math.round(goalAt[g.id].reduce((a, b) => a + b, 0) / goalAt[g.id].length)}. (${Math.round(goalAt[g.id].length / N * 100)}%)` : `${g.id} –`).join(' · '));
  if (opts.events) console.log('   események:', Object.entries(evc).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${(v / N).toFixed(2)}`).join(' '));
  return res;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2] || new URL('./engine.js', import.meta.url).pathname;
  const N = +(process.argv[3] || 300);
  const strats = process.argv.slice(4);
  const E = loadEngine(file);
  if (process.env.LV && process.env.LV !== 'endless' && !E.LEVELS.some(l => l.key === process.env.LV)) { console.error(`Ismeretlen pálya: LV=${process.env.LV}. Lehetőségek: ${E.LEVELS.map(l => l.key).join(', ')}`); process.exit(1); }
  for (const s of (strats.length ? strats : Object.keys(STRATS))) { const r = report(E, s, N, { events: process.env.EV, goals: process.env.GOALS, level: process.env.LV, city: process.env.CITY }); if (process.env.LV) { const st = r.map(x => x.stars); if (r[0].city) console.log('   városok:', [...new Set(r.map(x => x.city))].join(', ')); console.log("   csillag 0/1/2/3:", [0,1,2,3].map(k => Math.round(st.filter(v => v === k).length / N * 100) + "%").join(" ")); } }
}
