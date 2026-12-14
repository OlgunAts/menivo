const { randomUUID, createHash } = require('node:crypto');
module.exports = ({ db, run, one, app, post, editor, cafe, check, limited, local }) => {
  db.exec(`CREATE TABLE IF NOT EXISTS ideas (id TEXT PRIMARY KEY,slug TEXT,a TEXT,b TEXT,active INTEGER);
 CREATE UNIQUE INDEX IF NOT EXISTS one_active ON ideas(slug) WHERE active=1;
 CREATE TABLE IF NOT EXISTS votes (poll TEXT,voter TEXT,choice INTEGER,PRIMARY KEY(poll,voter))`);
  if (local && !one("SELECT id FROM ideas WHERE slug='luna'"))
    run(
      'INSERT INTO ideas VALUES(?,?,?,?,1)',
      randomUUID(),
      'luna',
      'Vişneli cold brew',
      'Lavantalı latte',
    );
  function result(slug) {
    const a = one('SELECT id,a,b,active FROM ideas WHERE slug=? ORDER BY rowid DESC LIMIT 1', slug);
    if (!a) return null;
    a.counts = [0, 1].map(
      (i) => one('SELECT count(*) n FROM votes WHERE poll=? AND choice=?', a.id, i).n,
    );
    return a;
  }
  app.get('/api/pulse/:slug', (q, r) => {
    cafe(q.params.slug);
    r.json(result(q.params.slug));
  });
  post('ideas', editor, ({ u, body: b }, r) => {
    if (b.close) run('UPDATE ideas SET active=0 WHERE slug=? AND id=?', u.slug, b.close);
    else {
      const a = b.a.trim(),
        c = b.b.trim();
      check(
        a &&
          c &&
          a.length <= 60 &&
          c.length <= 60 &&
          a.toLocaleLowerCase('tr') !== c.toLocaleLowerCase('tr'),
        'İki farklı ürün girin',
      );
      check(!result(u.slug)?.active, 'Önce mevcut oylamayı kapatın.');
      run('INSERT INTO ideas VALUES(?,?,?,?,1)', randomUUID(), u.slug, a, c);
    }
    r.json(result(u.slug));
  });
  post('vote', limited(12), ({ body: b }, r) => {
    cafe(b.slug);
    const poll = result(b.slug);
    check(
      poll?.active && poll.id === b.id && [0, 1].includes(b.choice) && /^[a-f0-9-]{36}$/.test(b.voter),
      'Oylama kapandı veya değişti.',
    );
    const voter = createHash('sha256')
      .update(poll.id + b.voter)
      .digest('hex');
    run(
      'INSERT INTO votes VALUES(?,?,?) ON CONFLICT(poll,voter) DO UPDATE SET choice=excluded.choice',
      poll.id,
      voter,
      b.choice,
    );
    r.json(result(b.slug));
  });
};
