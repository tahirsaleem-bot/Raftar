const L = require('C:/Raftar/ai-agent-starter/src/sheets/logisticsClient');
(async () => {
  const out = {};
  for (const fl of ['islamabad', 'rawalpindi']) {
    const C = L.forFleet(fl); const rows = await C.getAllRows();
    for (const r of rows) {
      const iso = L.parseSheetDate((r[C.COL.date] || '').trim()); if (!iso || iso < '2026-11-01') continue;
      out[(r[C.COL.hub] || '').trim() + '|' + iso] = { fpu: r[C.COL.fpu] || '', ldo: r[C.COL.ldo] || '' };
    }
  }
  require('fs').writeFileSync('C:/Raftar/ai-agent-starter/tools/lcd-test/truth.json', JSON.stringify(out, null, 1));
  console.log('rows', Object.keys(out).length);
})();
