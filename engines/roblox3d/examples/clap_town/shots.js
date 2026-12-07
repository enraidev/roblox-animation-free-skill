// Clap Town: "In this town, when you clap, everyone else freezes, until you clap again."
// Shots start on script words (K.find), so a new voice take never breaks the edit.
export default async function (K) {
  const W = (word, from = 0) => K.find(word, from);
  let kid; try { kid = await K.cast('hero'); } catch { kid = K.char('Kid', 'kid'); }
  const dad = K.char('Dad', 'dad'), mom = K.char('Mom', 'mom'), nerd = K.char('Nerd', 'girl');
  const teacher = K.char('Teacher', 'teacher'), bully = K.char('Bully', 'bully'), mayor = K.char('Mayor', 'mayor'), judge = K.char('Judge', 'judge');
  const thr = [K.char('Thrower1', { ...K.PRESETS.kid, shirt: '#E17055', hair: 'cap', hair_color: '#D63031' }), K.char('Thrower2', { ...K.PRESETS.kid, shirt: '#00B894', hair: 'spiky' }), K.char('Thrower3', { ...K.PRESETS.girl, shirt: '#6C5CE7' })];
  const walkers = [K.char('W1', { ...K.PRESETS.mom, shirt: '#FF7675', hair: 'long' }), K.char('W2', { ...K.PRESETS.dad, shirt: '#74B9FF', hair: 'cap' }), K.char('W3', { ...K.PRESETS.kid, shirt: '#FDCB6E' }), K.char('W4', { ...K.PRESETS.teacher, shirt: '#55EFC4', hair: 'bob' })];
  const pigeon = K.prop('pigeon');
  const balls = [K.prop('ball', '#E74C3C'), K.prop('ball', '#E74C3C'), K.prop('ball', '#E74C3C')];
  const markerP = K.prop('marker', '#111'), trophy = K.prop('trophy'), gavel = K.prop('gavel');

  // townsfolk strolling across the plaza (reused in several shots)
  const stroll = (s, t0 = 0, dur = 6, skip = []) => {
    const walk = (w, from, ry, to) => { if (skip.includes(w)) return; s.put(w, from, { ry }); s.walk(w, to, t0, t0 + dur); };
    walk(walkers[0], [-15, -13], Math.PI / 2, [10, -13.5]);
    walk(walkers[1], [15, -7], -Math.PI / 2, [-10, -11]);
    walk(walkers[2], [-11, -17.5], 0.5, [7, -18.5]);
    walk(walkers[3], [14, 9], -2.4, [-4, 13]);
  };
  // dodgeball: where a ball is after fraction k of its flight
  const ballFrom = [[-6, 4.6, -8], [0, 4.8, -8.2], [6, 4.6, -8]], ballTo = [[-1.2, 4.6, 6.6], [0.3, 5.4, 6.4], [1.4, 3.6, 6.6]];
  const ballAt = (i, k) => { const a = ballFrom[i], b = ballTo[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 1.2, a[2] + (b[2] - a[2]) * k]; };
  const FROZEN_K = 0.66;

  // 1. "In this town, when you clap, everyone else freezes,"  crane down onto Dad, he claps, the town stops
  K.shot(0, 'plaza: dad claps, town freezes', s => {
    const c = s.w(W('clap,')); s.set('plaza'); stroll(s, 0, 8);
    s.put(dad, [-3, 7], { ry: 0.25, expr: 'smile' }); s.do(dad, 'clap', c - 0.15); s.expr(dad, 'grin', c + 0.1);
    s.fly(pigeon, [[-26, 13, -8], [26, 12, 2]], 0, 3.4);
    s.freeze(walkers, c + 0.02);
    s.cam({ from: [-2, 15, 27], at: dad, lens: 30, move: 'crane', rise: -9, aim: [0, -1.2, 0] });
  });
  // 2. "freezes, until you clap again."  the frozen walkers, Dad claps again, they walk on
  K.shot(W('*freezes,*'), 'frozen town, clap again', s => {
    const c = s.w(W('clap', W('until'))); s.set('plaza'); stroll(s, -3.0, 7);
    s.put(dad, [-3, 7], { ry: 0.25, expr: 'grin' }); s.do(dad, 'clap', c - 0.15);
    s.freeze(walkers, 0, { until: c + 0.02, flash: false });
    s.cam({ at: dad, dist: 12, side: 5, h: 6.5, lens: 30, move: 'pull', amount: 0.08 });
  });
  // 3. "One kid found a cheat code."
  K.shot(W('One'), 'kid gets an idea', s => {
    s.set('plaza'); s.put(kid, [2, 8], { ry: 0.2, expr: 'sly' });
    s.do(kid, 'rub_hands', 0.4, 1.8); s.expr(kid, 'wink', s.w(W('cheat')));
    s.cam({ at: kid, dist: 8, side: 1.2, lens: 35, move: 'push', amount: 0.12 });
  });
  // 4. "Math test? Clap. Copied the answers."  one continuous shot: clap, class freezes, he copies
  K.shot(W('Math'), 'math test: clap, copy', s => {
    const c = s.w(W('Clap.', W('Math'))), cp = s.w(W('Copied')); s.set('classroom'); s.board('MATH TEST\n7 x 8 = ?');
    s.put(kid, 'desk1', { expr: 'worried' }); s.put(nerd, 'desk2', { expr: 'focus', do: 'write' });
    const cr = s.crowd(['desk0', 'desk3', 'desk4', 'desk5'], { do: 'write', expr: 'focus' });
    s.expr(kid, 'sly', c - 0.4); s.do(kid, 'clap', c - 0.15);
    s.freeze([nerd, ...cr], c + 0.02);
    s.walk(kid, [2.4, 1.6], cp - 0.3, cp + 0.1, { direct: true, ry: Math.PI / 2 }); s.walk(kid, [4.7, 1.6], cp + 0.1, cp + 0.55, { direct: true, ry: 2.3 }); s.do(kid, 'peek', cp + 0.55, 9); s.expr(kid, 'grin', cp + 0.7);
    s.cam({ from: [3.5, 6.0, -5.5], at: kid, lens: 34, move: 'push', amount: 0.06, from2: [7, 6.8, -6.5], t2: cp - 0.3, t2dur: 0.9 });
  });
  // 5. "Dodgeball? Clap. Walked right through."  balls stop in the air, he strolls between them
  K.shot(W('Dodgeball?'), 'dodgeball: clap, walk through', s => {
    const c = s.w(W('Clap.', W('Dodgeball?'))), wk = s.w(W('Walked')); s.set('gym');
    const tThrow = Math.max(0, c - 0.75), rel = tThrow + 0.25, fl = (c + 0.02 - rel) / FROZEN_K;
    s.put(kid, [0, 7], { ry: Math.PI, expr: 'shock' }); s.expr(kid, 'smug', c + 0.1); s.do(kid, 'clap', c - 0.15);
    ['thrower_l', 'thrower_c', 'thrower_r'].forEach((sp, i) => { s.put(thr[i], sp, { expr: 'angry' }); s.do(thr[i], 'throw', tThrow + i * 0.04, 0.6); });
    balls.forEach((b, i) => { s.fly(b, [ballFrom[i], ballTo[i]], rel, rel + fl, { arc: 1.2 }); s.show(b, rel); });
    s.freeze([...thr, ...balls], c + 0.02); s.sfx('whoosh', rel);
    s.walk(kid, [1.5, -0.5], wk - 0.1, s.d * 0.97, { direct: true });
    s.cam({ from: [8, 5.8, -4.5], at: [0.5, 4.8, 4.5], lens: 26, move: 'push', amount: 0.03, at2: kid, from2: [9.5, 6.2, -6.5], t2: wk - 0.1, t2dur: 1.0 });
  });
  // 6. "The bully? Clap. Drew him a mustache."
  K.shot(W('bully?') - 1, 'bully: clap, mustache', s => {
    const c = s.w(W('Clap.', W('bully?'))), d = s.w(W('Drew')), m = s.w(W('mustache.')); s.set('schoolyard');
    s.put(bully, [0, 0], { ry: 0, expr: 'angry', do: 'hips' }); s.put(kid, [0, 3.6], { ry: Math.PI, expr: 'scared' });
    s.expr(kid, 'sly', c); s.do(kid, 'clap', c - 0.15); s.freeze([bully], c + 0.02);
    s.walk(kid, [-1.6, 2.75], d - 0.3, d + 0.15, { ry: Math.PI - 0.5 }); s.expr(kid, 'grin', d);
    s.do(kid, 'draw_up', d + 0.15, 9); s.attach(markerP, kid, 'R', { off: [0, -2.05, 0.2], rot: [Math.PI / 2, 0, 0], from: d });
    s.faceStyle(bully, 'mustache', Math.max(d + 0.4, m - 0.1)); s.sfx('marker', d + 0.2); s.sfx('marker', m - 0.1);
    s.cam({ from: [8.5, 5.6, 4.5], at: [0, 5.0, 1.6], lens: 32, move: 'push', amount: 0.05, at2: bully, from2: [3.6, 6.4, 6.6], t2: d - 0.3, t2dur: 0.7 });
  });
  // 7. "But he forgot one thing."
  K.shot(W('But'), 'proud walk, then stops', s => {
    s.set('plaza'); stroll(s, 0, 8);
    s.put(kid, [-4, 2], { ry: 0.4, expr: 'proud' }); s.walk(kid, [0.5, 9.5], 0, s.d * 0.7);
    s.expr(kid, 'worried', s.w(W('thing.')));
    s.cam({ at: kid, dist: 9, lens: 33, h: 5.2, move: 'pull', amount: 0.05 });
  });
  // 8. "Everybody can clap. Clap. Clap. Clap."  hands come up, then everyone stutters: freeze, move, freeze
  K.shot(W('Everybody'), 'everybody can clap: clap clap clap', s => {
    const i0 = W('Clap.', W('Everybody')); const t = [s.w(i0), s.w(i0 + 1), s.w(i0 + 2)];
    s.set('plaza'); stroll(s, -0.8, 7, [walkers[1]]);
    const cl = [mom, dad, walkers[1]];
    s.put(kid, [0, 10], { ry: Math.PI, expr: 'worried' }); s.expr(kid, 'scared', t[0]); s.do(kid, 'panic', t[0] + 0.05, 9);
    s.put(mom, [0, 4.2], { ry: 0, expr: 'sly' }); s.put(dad, [-4.5, 5.5], { ry: 0.5, expr: 'sly' }); s.put(walkers[1], [4.5, 5.5], { ry: -0.5, expr: 'sly' });
    cl.forEach((c, k) => { s.do(c, 'ready_clap', 0.15 + k * 0.1, t[k] - 0.3); s.do(c, 'clap', t[k] - 0.15); });
    const others = [kid, walkers[0], walkers[2], walkers[3]];
    s.freeze(others, t[0] + 0.02, { until: t[1] - 0.05 }); s.freeze(others, t[1] + 0.02, { until: t[2] - 0.05 }); s.freeze(others, t[2] + 0.02);
    s.cam({ from: [0, 9.5, 23], at: [0, 3.8, 6.5], lens: 30, move: 'push', amount: 0.08, shake: 0.25, shakeAt: t[2], shakeDur: 0.3 });
  });
  // 9. "Nobody moved for a week."  frozen town, days and nights fly by
  K.shot(W('Nobody'), 'frozen week timelapse', s => {
    s.set('plaza', { light: 'timelapse', cycles: 3 });
    s.put(kid, [0, 10], { ry: Math.PI, expr: 'scared', do: 'panic' });
    s.put(mom, [0, 4.2], { ry: 0, expr: 'sly' }); s.put(dad, [-4.5, 5.5], { ry: 0.5, expr: 'sly' }); s.put(walkers[1], [4.5, 5.5], { ry: -0.5, expr: 'sly' });
    [mom, dad, walkers[1]].forEach(c => s.do(c, 'clap', -0.1));
    s.put(walkers[0], [-11.5, 7.6], { ry: Math.PI / 2 }); s.walk(walkers[0], [-6.5, 8], -0.6, 2, { direct: true });
    s.put(walkers[2], [12, 8.5], { ry: -1.4 }); s.walk(walkers[2], [7, 8.5], -0.5, 2, { direct: true });
    s.freeze('all', 0, { flash: false });
    s.cam({ from: [-15, 10, 22], at: [0, 3.5, 6], lens: 28, move: 'orbit', deg: 40 });
  });
  // 10. "So the mayor banned clapping."
  K.shot(W('So'), 'mayor bans clapping', s => {
    const b = s.w(W('banned')); s.set('townhall'); s.podium('NO\nCLAPPING');
    s.put(mayor, 'mayor', { expr: 'angry' }); s.attach(gavel, mayor, 'R', { off: [0, -2.0, 0.1], rot: [Math.PI / 2, 0, 0] });
    s.do(mayor, 'slam', b - 0.2, 0.6); s.talk(mayor, 0.1, b - 0.2); s.sfx('hammer', b + 0.02);
    s.crowd('row', { expr: 'shock' });
    s.stamp('BANNED!', b + 0.05, { y: 0.22 });
    s.cam({ from: [5.5, 5.5, -2.5], at: mayor, lens: 32, move: 'push', amount: 0.1, shake: 0.18, shakeAt: b + 0.02 });
  });
  // 10b. "Then the kid won the spelling bee."
  K.shot(W('Then'), 'kid wins spelling bee', s => {
    s.set('auditorium');
    s.put(kid, 'stage', { expr: 'proud' }); s.do(kid, 'trophy', 0.2, 9);
    s.attach(trophy, kid, 'R', { off: [-0.7, -2.15, 0], rot: [Math.PI, 0, 0], scale: 0.9 });
    s.put(judge, 'judge', { expr: 'happy' });
    s.crowd('row', { expr: 'happy', skip: ['row3'] }); s.sfx('ding', 0.25);
    s.cam({ from: [2.5, 4.8, -3], at: kid, lens: 30, move: 'push', amount: 0.1 });
  });
  // 11. "And out of habit... the whole town applauded."  hands come up, everyone claps at once -> everyone freezes
  K.shot(W('And'), 'hands come up, everyone applauds, all freeze', s => {
    const th = s.w(W('the', W('And'))), a = s.w(W('applauded.')); s.set('auditorium');
    s.put(kid, 'stage', { expr: 'proud', ry: Math.PI }); s.do(kid, 'trophy', -0.5, 99);
    s.attach(trophy, kid, 'R', { off: [-0.7, -2.15, 0], rot: [Math.PI, 0, 0], scale: 0.9 });
    s.put(mayor, 'row3', { expr: 'strain' }); s.do(mayor, 'ready_clap', 0.2, th); s.do(mayor, 'applaud', th + 0.05, 99); s.expr(mayor, 'happy', th);
    s.crowd('row', { expr: 'happy', do: 'ready_clap', at: 0.15, jitter: 0.7, dur: th - 0.1, skip: ['row3'] })
      .forEach((c, i) => s.do(c, 'applaud', th + 0.05 + (i % 3) * 0.03, 99));
    const fz = Math.max(th + 0.5, a + 0.12);
    s.freeze('all', fz); s.music(false, fz);
    s.cam({ from: [2.2, 6.0, -7.5], at: mayor, lens: 40, move: 'push', amount: 0.05, from2: [10, 10.5, -15], at2: [-1, 3.5, 3], t2: th - 0.15, t2dur: 0.45 });
  });
  // 12. "That was a year ago. The pigeon is still in the air."  frozen plaza, the camera rises to the pigeon
  K.shot(W('That'), 'a year later: the pigeon, still in the air', s => {
    const pg = s.w(W('pigeon') - 1); s.set('plaza', { light: 'sunset' });
    s.place(pigeon, [1.5, 8.5, 2], { ry: 1.2 });
    s.put(dad, [-3, 7], { ry: 0.25, expr: 'happy' }); s.do(dad, 'applaud', -0.2, 99);
    s.put(walkers[0], [-6, 3], { ry: 0.8, expr: 'happy' }); s.do(walkers[0], 'applaud', -0.3, 99);
    s.put(walkers[2], [6, 3.5], { ry: -0.7, expr: 'happy' }); s.do(walkers[2], 'applaud', -0.25, 99);
    s.put(walkers[3], [3, 9], { ry: -2.6, expr: 'happy' }); s.do(walkers[3], 'applaud', -0.15, 99);
    s.freeze('all', 0, { flash: false });
    s.title('1 YEAR LATER', 0.1, { dur: pg - 0.2 });
    s.music(true, pg); s.sfx('wind', 0.0, -6);
    s.cam({ from: [2, 5.5, 20], at: [0, 4.5, 6], lens: 32, move: 'push', amount: 0.03, handheld: 0.02,
            at2: [1.5, 8.8, 2], from2: [8, 9.5, 9], t2: pg - 0.35, t2dur: 1.2 });
  });
}
