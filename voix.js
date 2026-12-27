// Le micro (dictée avec Deepgram, par Internet) et la voix de l'ordinateur.
(function () {
  'use strict';

  const DUREE_MAX = 60000; // Le micro se coupe seul après une minute, pour ne pas user le crédit.
  const ATTENTE_FIN = 2000; // Temps laissé à Deepgram pour envoyer les derniers mots.

  function adresse() {
    const options = new URLSearchParams({
      model: 'nova-3',
      language: 'fr',
      interim_results: 'true',
      numerals: 'true',
      endpointing: '300',
      mip_opt_out: 'true', // Deepgram ne garde pas la voix pour entraîner ses modèles.
    });
    for (const mot of ['plus', 'moins', 'fois', 'divisé par', 'virgule', 'égal', 'efface', 'répète']) {
      options.append('keyterm', mot);
    }
    return 'wss://api.deepgram.com/v1/listen?' + options;
  }

  // Allume le micro et envoie le son à Deepgram.
  // surTexte(texte) : à chaque nouveau mot.
  // surFin(raison, texte) : une seule fois, à la fin. Raisons : 'fini', 'temps',
  // 'micro', 'absent', 'refus', 'coupe'.
  function ecouter({ cle, surPret, surTexte, surFin }) {
    let etat = 'debut'; // puis 'ecoute', 'fin' (on attend les derniers mots), 'termine'
    let flux, enregistreur, prise, minuteur;
    let ouverte = false;
    let sur = '';
    let texte = '';
    const attente = []; // le son enregistré avant que la connexion soit prête

    function couperMicro() {
      clearTimeout(minuteur);
      if (enregistreur && enregistreur.state !== 'inactive') enregistreur.stop();
      if (flux) flux.getTracks().forEach((piste) => piste.stop());
    }

    function terminer(raison) {
      if (etat === 'termine') return;
      etat = 'termine';
      couperMicro();
      if (prise) prise.close();
      if (raison) surFin(raison, texte);
    }

    function arreter(raison = 'fini') {
      if (etat === 'fin' || etat === 'termine') return;
      if (!ouverte || !enregistreur) return terminer(raison);
      etat = 'fin';
      enregistreur.addEventListener('stop', () => {
        if (prise.readyState === WebSocket.OPEN) prise.send('{"type":"CloseStream"}');
      });
      couperMicro();
      prise.onclose = () => terminer(raison);
      minuteur = setTimeout(() => terminer(raison), ATTENTE_FIN);
    }

    function connecter() {
      prise = new WebSocket(adresse(), ['token', cle]);
      prise.onopen = () => {
        ouverte = true;
        attente.splice(0).forEach((son) => prise.send(son));
      };
      prise.onmessage = ({ data }) => {
        if (etat === 'termine') return;
        const message = JSON.parse(data);
        if (message.type !== 'Results') return;
        texte = (sur + ' ' + message.channel.alternatives[0].transcript).trim();
        if (message.is_final) sur = texte;
        surTexte(texte);
      };
      prise.onclose = () => terminer(ouverte ? 'coupe' : 'refus');
    }

    async function demarrer() {
      try {
        const recu = await navigator.mediaDevices.getUserMedia({ audio: true });
        flux = recu;
      } catch (erreur) {
        return terminer(erreur.name === 'NotFoundError' ? 'absent' : 'micro');
      }
      if (etat !== 'debut') return couperMicro();
      etat = 'ecoute';
      enregistreur = new MediaRecorder(flux);
      enregistreur.ondataavailable = ({ data }) => {
        if (!data.size) return;
        if (prise.readyState === WebSocket.OPEN) prise.send(data);
        else if (prise.readyState === WebSocket.CONNECTING) attente.push(data);
      };
      connecter();
      enregistreur.start(250);
      minuteur = setTimeout(() => arreter('temps'), DUREE_MAX);
      surPret();
    }
    demarrer();

    // arreter : garde ce qui a été dit. annuler : oublie tout, sans rien signaler.
    return { arreter, annuler: () => terminer(null) };
  }

  // Voix de femme en français : d'abord celles de Windows, sinon celle de Google.
  const FEMMES = [/hortense/i, /julie/i, /denise/i, /eloise/i, /vivienne/i, /google.*fran/i];
  function voixDeFemme() {
    const francaises = speechSynthesis.getVoices().filter((voix) => /^fr/i.test(voix.lang));
    for (const nom of FEMMES) {
      const trouvee = francaises.find((voix) => nom.test(voix.name));
      if (trouvee) return trouvee;
    }
    return null;
  }
  speechSynthesis.getVoices(); // Chrome charge la liste des voix en avance.

  function parler(phrase) {
    const lecture = new SpeechSynthesisUtterance(phrase);
    lecture.lang = 'fr-FR';
    const voix = voixDeFemme();
    if (voix) lecture.voice = voix;
    speechSynthesis.cancel();
    speechSynthesis.speak(lecture);
  }

  globalThis.Voix = { ecouter, parler, seTaire: () => speechSynthesis.cancel() };
})();
