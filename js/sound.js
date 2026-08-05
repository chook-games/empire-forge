/* ═══════════════════════════════════════════════════════════
   Empire Forge — sound effects (WebAudio, zero external assets)
   ═══════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var ctx = null;
  var master = null;

  function ensure() {
    if (ctx) return true;
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch (e) { return false; }
  }

  function enabled() {
    var st = global.Game && global.Game.getState ? global.Game.getState() : null;
    return !st || st.settings.sound !== false;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!ctx || !master) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  var api = {
    /* Must be called from a user gesture (browser autoplay policy). */
    init: function () { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },

    click: function () {
      if (!enabled() || !ensure()) return;
      tone(520 + Math.random() * 120, 0.07, 'triangle', 0.12, 0, 900);
    },

    buy: function () {
      if (!enabled() || !ensure()) return;
      tone(392, 0.09, 'square', 0.10, 0);
      tone(523, 0.12, 'square', 0.10, 0.07);
    },

    error: function () {
      if (!enabled() || !ensure()) return;
      tone(180, 0.12, 'sawtooth', 0.10, 0, 120);
    },

    achieve: function () {
      if (!enabled() || !ensure()) return;
      tone(523, 0.12, 'triangle', 0.16, 0);
      tone(659, 0.12, 'triangle', 0.16, 0.09);
      tone(784, 0.2, 'triangle', 0.16, 0.18);
    },

    ascend: function () {
      if (!enabled() || !ensure()) return;
      var seq = [523, 659, 784, 1047];
      for (var i = 0; i < seq.length; i++) {
        tone(seq[i], 0.22, 'triangle', 0.18, i * 0.11);
      }
      tone(2093, 0.6, 'sine', 0.10, seq.length * 0.11);
    },
  };

  global.Sound = api;
})(typeof window !== 'undefined' ? window : globalThis);
