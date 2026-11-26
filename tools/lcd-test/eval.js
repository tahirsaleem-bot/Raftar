// Runs an LCD reader module over the test photos and checks each reading against the sheet.
// usage: node eval.js <module path> [label]
const fs = require('fs'), path = require('path');
const mod = require(path.resolve(process.argv[2]));
const idx = require('./index.json'), truth = require('./truth.json');
const { meterTypeFor } = require('C:/Raftar/ai-agent-starter/src/config/hubGroups');
const pkt = ts => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts));
(async () => {
  let ok = 0, ref = 0, wrong = 0; const res = {};
  for (const o of idx) {
    const t = truth[o.hub + '|' + pkt(o.ts)] || {};
    const vals = [t.fpu, t.ldo].map(v => parseFloat(String(v).replace(/,/g, ''))).filter(Number.isFinite);
    const r = await mod.readMeter(fs.readFileSync(path.join(__dirname, 'photos', o.file)), { integer: meterTypeFor(o.hub) === 'odometer' });
    let st;
    if (!r.ok) { st = 'REFUSE'; ref++; }
    else if (vals.some(v => Math.abs(v - r.km) < 0.05)) { st = 'OK'; ok++; }
    else { st = 'CHECK'; wrong++; }
    res[o.file] = { st, km: r.ok ? r.km : null, why: r.ok ? '' : r.reason };
    console.log(st.padEnd(6), o.hub.padEnd(20), pkt(o.ts), o.file.padEnd(40), r.ok ? r.km : r.reason, st === 'CHECK' ? `sheet ${vals.join('/')}` : '');
  }
  console.log(`read ${ok}  refused ${ref}  not-matching-sheet ${wrong}  of ${idx.length}`);
  fs.writeFileSync(path.join(__dirname, 'res_' + (process.argv[3] || 'x') + '.json'), JSON.stringify(res, null, 1));
})();
