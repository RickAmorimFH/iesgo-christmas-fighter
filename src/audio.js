'use strict';
(() => {
  const profiles = {
    nath: { voices: /maria|luciana|francisca|gisele|helo[ií]sa|fernanda|\bfemale\b/i, pitch: 1.12, rate: 1.08, fundamental: 245 },
    santa: { voices: /ant[oô]nio|ricardo/i, pitch: .74, rate: .90, fundamental: 112 },
    joao: { voices: /f[aá]bio|felipe/i, pitch: 1.06, rate: 1.07, fundamental: 163 },
    sandir: { voices: /daniel|duarte/i, pitch: .83, rate: .91, fundamental: 126 }
  };
  const maleVoice = /ant[oô]nio|ricardo|f[aá]bio|felipe|daniel|duarte|\bmale\b/i;
  const profileFor = id => profiles[id === 'super' ? 'sandir' : id] || profiles.nath;
  const priorities = { reaction: 1, special: 2, story: 3 };
  const patterns = [
    [0, 4, 7, 4, 5, 9, 7, 2], [0, 3, 7, 10, 0, 5, 8, 7],
    [0, 0, 3, 6, 7, 6, 3, -2], [0, 6, 3, 10, 0, 7, 11, 6], [0, 7, 4, 7, 9, 7, 5, 2]
  ];
  const speeds = [.22, .17, .16, .12, .28];
  const bases = [196, 164, 130, 146, 220];
  const effects = {
    jab: { frequency: 167, duration: .070, bass: .26, crack: 1750, noise: .34 },
    heavy: { frequency: 102, duration: .146, bass: .49, crack: 880, noise: .58 },
    kick: { frequency: 128, duration: .107, bass: .37, crack: 1070, noise: .49 },
    air: { frequency: 176, duration: .103, bass: .31, crack: 1480, noise: .57 },
    grab: { frequency: 93, duration: .168, bass: .53, crack: 690, noise: .58 },
    block: { frequency: 470, duration: .082, bass: .26, crack: 3000, noise: .43 },
    'energy-hit': { frequency: 131, duration: .162, bass: .47, crack: 2140, noise: .58 }
  };

  function pronounce(text) {
    return text.replace(/^Ho, ho, ho!/i, 'Rô! Rô! Rô!')
      .replace(/SELECT\s*\*\s*FROM/gi, 'Seléct asterisco from')
      .replace(/\bWHERE\b/gi, 'uér').replace(/\s*=\s*0/g, ' igual a zero')
      .replace(/\bDROP DATABASE\b/gi, 'Dróp dêita beis')
      .replace(/\bDROP\b/gi, 'dróp').replace(/\bOVERCLOCK\b/gi, 'ôverclóque')
      .replace(/\bdebug\b/gi, 'dibâgue').replace(/\bbug\b/gi, 'bâgue')
      .replace(/\bbackup\b/gi, 'bécape');
  }

  function localVoice(synth, profile) {
    const voices = synth.getVoices().filter(voice => voice.localService && /^pt(?:[-_]|$)/i.test(voice.lang));
    const brazilian = voices.filter(voice => /^pt[-_]BR$/i.test(voice.lang));
    const pool = brazilian.length ? brazilian : voices;
    return pool.find(voice => profile.voices.test(voice.name))
      || (profile !== profiles.nath && pool.find(voice => maleVoice.test(voice.name)))
      || pool.find(voice => voice.default) || pool[0];
  }

  const saved = CF.storage.get('audio', {});
  const volume = (value, fallback) => Number.isFinite(value) ? CF.clamp(value, 0, 1) : fallback;
  const settings = {
    music: volume(saved?.music, .22),
    fx: volume(saved?.fx, .45),
    voice: volume(saved?.voice, .5)
  };
  let speech = null;
  let batch = null;
  let nextSpeechAt = 0;
  let lastVocal = -Infinity;
  let lastCall = { key: '', time: -Infinity };
  const voiceSources = new Set();
  const decodedClips = new Map();
  const failedClips = new Set();
  const nowSeconds = () => performance.now() / 1000;

  const audio = CF.audio = {
    ctx: null, track: -1, step: 0, last: 0, settings,

    start() {
      try {
        if (!this.ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          this.ctx = new Context();
          this.buses = {};
          for (const channel of ['music', 'fx', 'voice']) {
            const bus = this.buses[channel] = this.ctx.createGain();
            bus.gain.value = 0;
            bus.connect(this.ctx.destination);
            this.updateVolume(channel);
          }
        }
        if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      } catch {
        // Speech and captions remain available when sound output cannot start.
      }
    },

    setVolume(channel, value) {
      if (!Object.hasOwn(settings, channel)) return;
      settings[channel] = volume(value, settings[channel]);
      this.updateVolume(channel);
      if (channel === 'voice' && settings.voice === 0) this.cancelVoices();
    },

    updateVolume(channel) {
      if (!this.buses?.[channel]) return;
      let level = settings[channel];
      if (channel === 'music') level *= this.track === -2 ? 0 : batch ? .26 : 1;
      this.buses[channel].gain.setTargetAtTime(level, this.ctx.currentTime, .05);
    },

    playSource(source, duration, level, channel, delay = 0, filter = null) {
      const start = this.ctx.currentTime + delay;
      const envelope = this.ctx.createGain();
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.linearRampToValueAtTime(level, start + Math.min(.009, duration / 4));
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
      if (filter) {
        source.connect(filter);
        filter.connect(envelope);
      } else {
        source.connect(envelope);
      }
      envelope.connect(this.buses[channel]);
      if (channel === 'voice') voiceSources.add(source);
      source.onended = () => {
        voiceSources.delete(source);
        source.disconnect();
        filter?.disconnect();
        envelope.disconnect();
      };
      source.start(start);
      source.stop(start + duration);
    },

    tone(frequency, duration, type, level, slide = 0, channel = 'fx', delay = 0, formant = 0) {
      if (this.ctx?.state !== 'running' || !this.buses?.[channel] || !settings[channel] || !level) return;
      const oscillator = this.ctx.createOscillator();
      const start = this.ctx.currentTime + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(25, frequency + slide), start + duration);
      this.playSource(oscillator, duration, level, channel, delay, formant ? this.bandpass(formant, 2.8) : null);
    },

    bandpass(frequency, q) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = frequency;
      filter.Q.value = q;
      return filter;
    },

    noise(frequency, duration, level, channel = 'fx', delay = 0) {
      if (this.ctx?.state !== 'running' || !this.buses?.[channel] || !settings[channel]) return;
      if (!this.noiseBuffer) {
        const length = Math.ceil(this.ctx.sampleRate * .28);
        this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const samples = this.noiseBuffer.getChannelData(0);
        let seed = 2871343;
        for (let i = 0; i < length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          samples[i] = seed / 2147483648 - 1;
        }
      }
      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      this.playSource(source, duration, level, channel, delay, this.bandpass(frequency, .9));
    },

    fx(kind, id) {
      const impact = effects[kind === 'rush' ? 'heavy' : kind === 'hit' ? 'jab' : kind];
      if (kind === 'ultimate-impact') {
        this.tone(82, .24, 'triangle', .49, -44);
        this.noise(2040, .20, .49);
        this.tone(490, .26, 'sine', .20, -290, 'fx', .045);
      } else if (impact) {
        this.tone(impact.frequency, impact.duration, 'triangle', impact.bass, -impact.frequency * .54);
        this.noise(impact.crack, impact.duration * .70, impact.noise);
        if (kind === 'grab') this.noise(1700, .046, .26, 'fx', .02);
      } else if (kind === 'special') {
        this.tone(126, .27, 'triangle', .27, 290);
        if (id === 'santa') {
          [392, 523, 660].forEach((note, i) => this.tone(note, .20, 'sine', .29, 0, 'fx', i * .07));
        } else if (id === 'joao') {
          this.tone(310, .23, 'square', .17, 330);
          this.noise(2950, .16, .35, 'fx', .08);
        } else if (id === 'sandir' || id === 'super') {
          this.tone(76, .48, 'sawtooth', .28, id === 'super' ? 420 : 249);
          this.tone(545, .24, 'triangle', .24, -320, 'fx', .11);
        } else {
          this.tone(262, .30, 'triangle', .26, 503, 'fx', .04);
          this.noise(1830, .20, .25, 'fx', .11);
        }
      } else if (kind === 'pendrive') {
        this.tone(568, .09, 'sine', .35, 150);
        this.tone(900, .14, 'triangle', .27, -150, 'fx', .09);
        this.noise(1950, .18, .20, 'fx', .16);
      } else if (kind === 'ui') {
        this.tone(550, .08, 'sine', .18, 200);
      } else if (kind === 'win') {
        [0, 4, 7, 12].forEach((note, i) => this.tone(260 * 2 ** (note / 12), .3, 'triangle', .25, 0, 'fx', i * .11));
      }
    },

    vocal(id, reaction) {
      const now = nowSeconds();
      if (!settings.voice || batch || now - lastVocal < 1.55) return;
      lastVocal = now;
      const profile = profileFor(id);
      const duration = reaction === 'hurt' ? .23 : .17;
      const pitch = profile.fundamental * (reaction === 'effort' ? 1.13 : 1);
      this.tone(pitch, duration, 'sawtooth', .29, -pitch * .42, 'voice', .012, reaction === 'hurt' ? 710 : 960);
      this.tone(pitch, duration * .82, 'triangle', .18, -pitch * .39, 'voice');
      this.noise(1250, duration * .65, .25, 'voice');
      if (reaction === 'laugh' || reaction === 'victory') {
        this.tone(pitch, duration, 'sawtooth', .27, -pitch * .28, 'voice', .15, 860);
      }
    },

    dialogue(lines, onLine) {
      this.cancelVoices();
      if (!this.queue(lines, priorities.story, onLine)) onLine?.(-1);
    },

    say(text, { id = 'sandir', priority = 'special' } = {}) {
      const rank = priorities[priority] ?? priorities.special;
      const now = nowSeconds();
      const key = id + ':' + text;
      if ((batch && batch.rank >= rank) || (lastCall.key === key && now - lastCall.time < 3)) return;
      this.cancelVoices(false);
      if (this.queue([{ id, text }], rank)) lastCall = { key, time: now };
    },

    queue(lines, rank, onLine) {
      if (!settings.voice || !lines.length) return false;
      const now = nowSeconds();
      batch = { lines, rank, onLine, index: 0, readyUntil: now + .65 };
      this.nextVoice(now);
      return true;
    },

    nextVoice(now) {
      if (!batch || speech || now < nextSpeechAt) return;
      if (batch.index >= batch.lines.length) {
        this.cancelVoices(false);
        return;
      }
      const { id, text } = batch.lines[batch.index];
      const clip = CF.voiceClips?.[id]?.[text];
      if (clip && this.ctx && !failedClips.has(clip)) {
        if (this.ctx.state === 'running') {
          this.playClip(clip, now);
          return;
        }
        if (now < batch.readyUntil) return;
      }
      try {
        const synth = window.speechSynthesis;
        const profile = profileFor(id);
        const voice = synth && window.SpeechSynthesisUtterance && localVoice(synth, profile);
        if (!voice) {
          if (now >= batch.readyUntil) this.cancelVoices(false);
          return;
        }
        const lineIndex = batch.index++;
        const utterance = new window.SpeechSynthesisUtterance(pronounce(text));
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.pitch = profile.pitch;
        utterance.rate = profile.rate;
        utterance.volume = settings.voice;
        speech = { utterance, deadline: now + 2.5 };
        utterance.onstart = () => {
          if (speech?.utterance !== utterance) return;
          speech.deadline = nowSeconds() + Math.max(5, text.length / 8 + 2);
          this.updateVolume('music');
          batch.onLine?.(lineIndex);
          if (id === 'super') {
            this.tone(280, .16, 'square', .11, -87, 'voice');
            this.tone(780, .12, 'triangle', .14, -360, 'voice', .10);
          }
        };
        utterance.onend = () => {
          if (speech?.utterance !== utterance) return;
          this.finishLine();
        };
        utterance.onerror = () => {
          if (speech?.utterance === utterance) this.cancelVoices(false);
        };
        synth.speak(utterance);
      } catch {
        this.cancelVoices(false);
      }
    },

    async playClip(clip, now) {
      const record = { deadline: now + 2.5 };
      speech = record;
      try {
        let buffer = decodedClips.get(clip);
        if (!buffer) {
          const bytes = Uint8Array.from(atob(clip), char => char.charCodeAt(0));
          buffer = await this.ctx.decodeAudioData(bytes.buffer);
          decodedClips.set(clip, buffer);
        }
        if (speech !== record) return;
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.buses.voice);
        source.onended = () => {
          source.disconnect();
          if (speech === record) this.finishLine();
        };
        source.start();
        record.source = source;
        record.deadline = nowSeconds() + buffer.duration + 1;
        this.updateVolume('music');
        const lineIndex = batch.index++;
        batch.onLine?.(lineIndex);
      } catch {
        if (speech !== record) return;
        failedClips.add(clip);
        speech = null;
        this.nextVoice(nowSeconds());
      }
    },

    finishLine() {
      speech = null;
      if (batch.index >= batch.lines.length) this.cancelVoices(false);
      else nextSpeechAt = nowSeconds() + .15;
    },

    cancelVoices(resetCooldown = true) {
      const done = batch?.onLine;
      const playback = speech;
      batch = speech = null;
      nextSpeechAt = 0;
      if (resetCooldown) {
        lastVocal = -Infinity;
        lastCall = { key: '', time: -Infinity };
      }
      if (playback?.utterance) window.speechSynthesis?.cancel();
      playback?.source?.stop();
      for (const source of voiceSources) source.stop();
      voiceSources.clear();
      this.updateVolume('music');
      done?.(-1);
    },

    music(track) {
      this.track = track;
      this.step = 0;
      this.last = 0;
      this.updateVolume('music');
    },

    tick(now) {
      if (speech && now > speech.deadline) this.cancelVoices(false);
      else if (batch && !speech) this.nextVoice(now);
      if (this.ctx?.state !== 'running' || this.track === -2 || !settings.music) return;
      const track = this.track === -1 ? 4 : this.track;
      const speed = speeds[track];
      if (now - this.last < speed) return;
      this.last = now;
      const note = this.step++;
      const base = bases[track];
      this.tone(base * 2 ** (patterns[track][note % 8] / 12), speed * .85, 'triangle', .16, 0, 'music');
      if (note % 2 === 0) this.tone(base / 2, .16, 'square', .08, 0, 'music');
      if (note % 4 === 0) this.tone(72, .1, 'sine', .17, -40, 'music');
    }
  };
})();
