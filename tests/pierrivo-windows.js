// Test automatique de Pierrivo sous Windows : installation, écrans, PDF, sauvegarde, mise à jour
const { _electron } = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os');
const EXE = process.env.PV_EXE, ARGS = process.env.PV_ARGS ? process.env.PV_ARGS.split('|') : [], ATT = process.env.PV_VERSION, MODE = process.argv[2] || 'complet';
const OUT = path.resolve('captures'); fs.mkdirSync(OUT, { recursive: true });
let ko = 0, n = 0; const ok = (nom, v, d = '') => { n++; if (!v) { ko++; console.log('ERREUR  ' + nom + ' ' + d); } else console.log('ok      ' + nom + ' ' + d); };
async function ouvre() { const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE; const a = await _electron.launch({ executablePath: EXE, args: ARGS, env, timeout: 60000 }), p = await a.firstWindow(); const e = []; p.on('pageerror', x => e.push(String(x))); p.on('dialog', d => d.accept().catch(() => {})); await p.waitForTimeout(3000); return { a, p, e }; }
const va = async (p, v) => { await p.evaluate(h => { location.hash = h; }, v); await p.waitForTimeout(500); return p.innerText('#view'); };
(async () => {
  let { a, p, e } = await ouvre();
  const v = await a.evaluate(({ app }) => app.getVersion()); console.log('Version lancée :', v, '| Windows', os.release());
  if (ATT) ok('version attendue', v === ATT, v);
  if (MODE !== 'verif') {
    if (await p.locator('#onbForm').count()) {
      await p.fill('#onbForm [name=nom]', 'Client Test'); await p.fill('#onbForm [name=adresse]', '1 rue du Test, 03200 Vichy'); await p.click('#onbForm button'); await p.waitForTimeout(500);
      await p.click('[data-act=quiLoue][data-v=nom],[data-act=quiLoue]'); await p.waitForTimeout(400);
      if (!(await p.locator('#mform [name=l_nom]').count())) { await p.click('#mok').catch(() => {}); await p.waitForTimeout(400); }
      await p.fill('#mform [name=nom]', 'T2 Robot'); await p.fill('#mform [name=l_nom]', 'Alex Martin'); await p.fill('#mform [name=l_loyer]', '612'); await p.click('#mok'); await p.waitForTimeout(1200);
    }
    ok('bien créé', /T2 Robot/.test(await va(p, 'biens')));
  }
  if (MODE === 'prepare') { await p.waitForTimeout(1500); await a.close(); console.log(ko ? 'ECHEC' : 'PREPARE'); process.exit(ko ? 1 : 0); }
  if (MODE === 'complet') { await a.close(); ({ a, p, e } = await ouvre()); }
  ok('données retrouvées après fermeture' + (MODE === 'verif' ? ' et mise à jour' : ''), /T2 Robot/.test(await va(p, 'biens')) && /612/.test(await p.innerText('#view')));
  await va(p, 'reglages'); await p.click('[data-act=demoStart]'); await p.waitForTimeout(1500);
  for (const s of 'tableau biens loyers mois banque depenses entretien documents fiscal simulateur reglages structures compta checkup aide location'.split(' ')) {
    const t = await va(p, s); ok('écran ' + s, t.length > 80 && !/NaN|undefined|\[object/.test(t), t.length + ' caractères');
    ok('largeur ' + s, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.screenshot({ path: path.join(OUT, s + '.png') });
  }
  const f = await va(p, 'fiscal'), t44 = f.slice(f.indexOf('Ligne 2044'), f.indexOf('Résultat foncier'));
  ok('récap 2044 sans le bien de la SCI', !/Studio Bellerive/.test(t44) && /T2 Vichy centre/.test(t44)); ok('cases du meublé', /5NA/.test(f) && !/5ND/.test(f));
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'pv-'));
  await a.evaluate(({ dialog, shell }, d) => { let i = 0; dialog.showSaveDialog = async (...x) => { const o = x[x.length - 1] || {}; return { canceled: false, filePath: d + '/' + (++i) + '-' + String(o.defaultPath || 'f').split(/[\\/]/).pop() }; }; dialog.showMessageBoxSync = () => 0; shell.showItemInFolder = () => {}; shell.openPath = async () => ''; }, D);
  await p.evaluate(() => document.querySelector('[data-act=pdf2044]').click()); await p.waitForTimeout(2500);
  await va(p, 'documents'); for (const d of ['quittance', 'bail', 'echeance', 'releve', 'attestation']) { const b = p.locator(`[data-act=doc][data-doc=${d}]`); if (!(await b.count())) continue; await b.first().click(); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#mok').click()); await p.waitForTimeout(1800); if (await p.isVisible('#ov')) await p.click('#mcancel'); }
  const L = fs.readdirSync(D); for (const x of L) { const b = fs.readFileSync(path.join(D, x)); ok('PDF ' + x, b.slice(0, 5).toString() === '%PDF-' && b.length > 15000, b.length + ' octets'); fs.copyFileSync(path.join(D, x), path.join(OUT, x)); }
  ok('au moins 4 PDF', L.length >= 4, String(L.length)); ok('aucune erreur interne', !e.length, e.join(' | '));
  await a.close(); console.log(`${n} contrôles, ${ko} erreur(s)`); process.exit(ko ? 1 : 0);
})().catch(x => { console.log('ERREUR  arrêt', x); process.exit(1); });
