// Bunyi dibuat langsung di peramban, tanpa berkas audio.
let ctx, nyala = true;
export function aktifkan() { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); }
export const aturBunyi = (v) => { nyala = v; };
function nada(f, mulai, lama, tipe = 'triangle', keras = .14, ke = f) {
  if (!ctx || !nyala) return;
  const t = ctx.currentTime + mulai, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipe; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + lama);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + lama + .02);
}
export const bunyi = {
  ambil: (n = 1) => { const d = 520 * 2 ** (Math.min(n - 1, 8) / 12); nada(d, 0, .12); nada(d * 1.5, .07, .2); },
  lawan: () => nada(300, 0, .14, 'sine', .1, 220),
  salah: () => { nada(170, 0, .2, 'square', .06, 110); },
  perintah: () => { nada(1320, 0, .5, 'sine', .12); nada(1980, .02, .35, 'sine', .05); },
  buka: () => nada(150, 0, .16, 'sawtooth', .05, 260),
  bonus: () => [523, 659, 784, 1046].forEach((f, i) => nada(f, i * .06, .2)),
  ketuk: () => nada(420, 0, .06, 'triangle', .1),
  dapat: () => { nada(660, 0, .1); nada(990, .07, .18); },
  pasang: () => { nada(240, 0, .08, 'square', .06); nada(480, .08, .16); },
  lempar: () => nada(300, 0, .16, 'sine', .1, 760),
  kena: () => { nada(220, 0, .18, 'square', .09, 90); nada(900, .02, .1, 'triangle', .08, 500); },
  detik: () => nada(880, 0, .07, 'square', .04),
  mulai: () => nada(784, 0, .5, 'triangle', .16),
  menang: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => nada(f, i * .12, .32, 'triangle', .15)),
  kalah: () => [392, 349, 311, 262].forEach((f, i) => nada(f, i * .17, .3, 'sine', .12)),
};
