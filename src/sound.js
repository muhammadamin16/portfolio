export function sound(state) {
  const ctx = new AudioContext(),
    gain = () => ctx.createGain(),
    out = gain(),
    wind = gain(),
    music = gain(),
    analyser = ctx.createAnalyser();
  out.connect(analyser).connect(ctx.destination);
  wind.connect(out);
  music.connect(out);
  analyser.fftSize = 64;
  const bins = new Uint8Array(32);
  const data = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
    samples = data.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  src.buffer = data;
  src.loop = true;
  src.connect(filter).connect(wind);
  src.start();
  function tone(freq, len, level, dest = out, type = "sine", attack = 0.016) {
    const osc = ctx.createOscillator(),
      env = gain(),
      t = ctx.currentTime;
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(env).connect(dest);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(level, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.start(t);
    osc.stop(t + len);
  }
  let last = state.p,
    beat = 0,
    next = 0;
  function update() {
    const t = ctx.currentTime,
      p = state.p;
    out.gain.setTargetAtTime(state.mute ? 0 : state.volume, t, 0.04);
    wind.gain.setTargetAtTime(0.14 * (1 - p), t, 0.2);
    filter.frequency.setTargetAtTime(
      410 + Math.sin(t * 0.69) * 120 + 380 * Math.exp(-((p - 0.29) ** 2) * 190),
      t,
      0.15,
    );
    music.gain.setTargetAtTime(
      (0.36 + p * 0.58) * (1 - state.night * 0.4),
      t,
      0.42,
    );
    if (t >= next) {
      const f = [
        293.66, 440, 554.37, 659.25, 369.99, 493.88, 587.33, 440, 246.94,
        369.99, 440, 554.37, 220, 329.63, 493.88, 440,
      ][beat % 16];
      tone(f, 3, 0.12, music);
      tone(f * 2.003, 1.32, 0.032, music);
      if (beat % 4 === 0) {
        tone(f / 4, 7, 0.2, music, "sine", 1);
        tone(f * 0.75, 6, 0.052, music, "triangle", 1.3);
      }
      if (p > 0.19 && p < 0.41 && beat % 3 === 0) tone(1490, 0.21, 0.012);
      beat++;
      next = t + 0.88 + state.night * 0.31 - p * 0.22;
    }
    if (p > 0.55 && last <= 0.55) tone(94, 0.52, 0.038, out, "triangle", 0.12);
    if (p > 0.67 && last <= 0.67)
      [523, 784, 987].forEach((f) => tone(f, 1.25, 0.044));
    last = p;
    analyser.getByteFrequencyData(bins);
    return bins;
  }
  return { ctx, update, click: () => tone(880, 0.11, 0.034) };
}
