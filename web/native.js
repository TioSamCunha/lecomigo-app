/* Lê Comigo — ponte com o celular quando o jogo roda como app (Capacitor).
   No navegador comum este arquivo não faz nada: o jogo usa o microfone e a voz do próprio navegador. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.registerPlugin) return;
  var SR = C.registerPlugin('SpeechRecognition');
  var TTS = C.registerPlugin('TextToSpeech');
  var FS = C.registerPlugin('Filesystem');
  var SH = C.registerPlugin('Share');
  var ios = C.getPlatform() === 'ios';

  /* Microfone: o jogo espera escuta contínua (liga uma vez, fica ouvindo até desligar).
     O reconhecimento do celular para sozinho depois de um silêncio, então religamos
     enquanto a criança não tocar no microfone de novo. */
  function dictation() {
    var cbP = function () {}, cbF = function () {}, cbS = function () {};
    var want = false, live = false, last = '', quiet = null, again = null, dog = null, busy = false, fails = 0, since = 0, hooked = false;
    function fin() {
      clearTimeout(quiet); quiet = null;
      if (last) { var t = last; last = ''; try { cbF({ text: t }); } catch (e) {} }
    }
    function idle() { want = false; live = false; clearInterval(dog); dog = null; clearTimeout(again); again = null; cbS({ state: 'idle' }); }
    function relaunch(ms) {
      clearTimeout(again);
      again = setTimeout(function () { again = null; fin(); if (want) run(); else idle(); }, ms);
    }
    function hook() {
      if (hooked) return Promise.resolve(); hooked = true;
      return Promise.all([
        SR.addListener('partialResults', function (d) {
          var t = d && d.matches && d.matches[0];
          if (!t || t === last) return;
          last = t; fails = 0; try { cbP({ text: t }); } catch (e) {}
          clearTimeout(quiet);
          /* 1,3 s sem mudança fecha a frase (no iPhone a escuta não para sozinha) */
          quiet = setTimeout(function () { fin(); if (ios && want) SR.stop().catch(function () {}); }, 1300);
        }),
        SR.addListener('listeningState', function (d) {
          if (d && d.status === 'started') { live = true; return; }
          live = false;
          /* o Android manda o resultado final logo depois de parar: espera um pouco */
          if (!again) relaunch(ios ? 300 : 800);
        })
      ]);
    }
    function run() {
      if (!want || busy) return;
      if (Date.now() - since < 1500) fails++;
      if (fails > 5) { idle(); return; }
      busy = true; since = Date.now();
      SR.start({ language: 'pt-BR', maxResults: 1, partialResults: true, popup: false })
        .then(function (r) {
          busy = false;
          var t = r && r.matches && r.matches[0];
          if (t) { last = t; fin(); }
        }, function () { busy = false; if (want && !again) relaunch(600); });
    }
    function watch() {
      clearInterval(dog);
      /* se a escuta caiu sem aviso (silêncio longo, erro), religa */
      dog = setInterval(function () {
        if (!want || busy || again) return;
        SR.isListening().then(function (r) { if (want && !busy && !again && r && r.listening === false) relaunch(0); }).catch(function () {});
      }, 2000);
    }
    return {
      onPartial: function (f) { cbP = f; },
      onFinal: function (f) { cbF = f; },
      onState: function (f) { cbS = f; },
      start: function () {
        return SR.available().then(function (a) {
          if (!a || !a.available) throw { code: 'sr_blocked' };
          return SR.checkPermissions();
        }).then(function (p) {
          if (p && p.speechRecognition === 'granted') return p;
          return SR.requestPermissions();
        }).then(function (p) {
          if (!p || p.speechRecognition !== 'granted') throw { code: 'not_granted' };
          return hook();
        }).then(function () {
          want = true; fails = 0; since = 0; last = '';
          cbS({ state: 'listening' });
          run(); watch();
        });
      },
      stop: function () {
        want = false; fin();
        return SR.stop().catch(function () {}).then(idle);
      }
    };
  }

  /* Voz que lê as palavras */
  var tts = {
    speak: function (text, o) {
      o = o || {};
      return TTS.speak({ text: String(text), lang: o.language || 'pt-BR', rate: o.rate || 0.85, pitch: 1, volume: 1, category: 'playback' });
    },
    stop: function () { return TTS.stop(); }
  };

  /* Exportar perfil: grava o arquivo e abre o menu de compartilhar do celular */
  var downloads = {
    save: function (o) {
      return FS.writeFile({ path: o.filename, data: String(o.data), directory: 'CACHE', encoding: 'utf8' })
        .then(function (r) { return SH.share({ title: o.filename, dialogTitle: 'Salvar ou enviar o perfil', files: [r.uri] }); })
        .catch(function (e) {
          var m = String((e && (e.message || e.errorMessage)) || e);
          if (/cancel/i.test(m)) throw { code: 'declined' };
          throw { code: 'failed', message: m };
        });
    }
  };

  var caps = { dictation: dictation(), tts: tts, downloads: downloads };
  window.claude = { use: function (n) { return Promise.resolve(caps[n] || null); } };

  /* Pausar o jogo também cala a voz do celular */
  document.addEventListener('visibilitychange', function () { if (document.hidden) TTS.stop().catch(function () {}); });
})();
