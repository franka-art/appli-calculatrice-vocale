// Les boutons, le clavier et l'écran. Le calcul lui-même est dans calcul.js.
(function () {
  'use strict';

  const OPERATIONS = ['+', '−', '×', '÷'];
  const CHIFFRES_MAX = 12;
  const TOUCHES_CLAVIER = {
    '.': ',', '-': '−', '*': '×', '/': '÷', Enter: '=', Backspace: '←', Escape: 'C',
  };

  const petit = document.getElementById('calcul');
  const grand = document.getElementById('resultat');

  // Le calcul en cours : des nombres et des opérations, dans l'ordre.
  // Un nombre est un texte (« 12,5 ») ou un résultat gardé ({ resultat, exact }).
  let elements = [];
  // Le résultat après « = », sinon null.
  let reponse = null;
  // La dernière phrase lue, pour « répète ».
  let phrase = '';
  // La dictée en cours, sinon null.
  let dictee = null;

  const dernier = () => elements[elements.length - 1];
  const estOperation = (element) => OPERATIONS.includes(element);

  function montrer(element) {
    if (typeof element === 'object') return element.resultat;
    const [entier, decimales] = element.split(',');
    return Calcul.espacerMilliers(entier) + (decimales === undefined ? '' : ',' + decimales);
  }

  // Un résultat gardé redevient un nombre modifiable.
  const enTexte = (element) => (typeof element === 'object' ? element.resultat.replace(/\s/g, '') : element);

  function ajouterChiffre(touche) {
    if (reponse) effacerTout();
    if (!elements.length || estOperation(dernier())) {
      elements.push(touche === ',' ? '0,' : touche);
      return;
    }
    const nombre = enTexte(dernier());
    if (touche === ',') {
      if (nombre.includes(',')) return;
    } else if (nombre.replace(/\D/g, '').length >= CHIFFRES_MAX) {
      return;
    }
    elements[elements.length - 1] = nombre === '0' && touche !== ',' ? touche : nombre + touche;
  }

  function ajouterOperation(operation) {
    if (reponse) {
      if (reponse.erreur) return;
      elements = [reponse];
      reponse = null;
    }
    if (!elements.length) elements.push('0');
    if (estOperation(dernier())) elements.pop();
    elements.push(operation);
  }

  function effacerDernier() {
    if (reponse) {
      reponse = null; // On revient au calcul, pour le corriger.
      return;
    }
    const element = elements.pop();
    if (element === undefined || estOperation(element)) return;
    const reste = enTexte(element).slice(0, -1);
    if (reste && reste !== '−') elements.push(reste);
  }

  function effacerTout() {
    elements = [];
    reponse = null;
  }

  function egale() {
    if (reponse || !elements.length) return;
    if (estOperation(dernier())) elements.pop();
    reponse = Calcul.calculer(elements.map((e) => (typeof e === 'object' ? e.exact : e)).join(''));
    phrase = Mots.dire(elements, reponse);
    Voix.parler(phrase);
  }

  function afficher() {
    const calcul = elements.map(montrer).join(' ');
    const texte = reponse ? reponse.erreur || reponse.resultat : calcul || '0';
    petit.textContent = reponse ? calcul + ' =' : '';
    grand.textContent = texte;
    grand.className = texte.length > 22 ? 'long' : texte.length > 12 ? 'moyen' : '';
    // Si le calcul est très long, on garde la fin visible.
    grand.scrollTop = grand.scrollHeight;
    petit.scrollTop = petit.scrollHeight;
  }

  function appuyer(touche) {
    if (!/^[0-9,+−×÷=←C]$/.test(touche)) return false;
    // Une touche coupe le micro. Le calcul déjà dicté reste à l'écran.
    if (dictee) finirDictee();
    Voix.seTaire();
    dire('');
    if (/^[0-9,]$/.test(touche)) ajouterChiffre(touche);
    else if (estOperation(touche)) ajouterOperation(touche);
    else if (touche === '=') egale();
    else if (touche === '←') effacerDernier();
    else effacerTout();
    afficher();
    return true;
  }

  // ----- La dictée -----

  const micro = document.getElementById('micro');
  const texteMicro = document.getElementById('texte-micro');
  const message = document.getElementById('message');
  const MESSAGES = {
    micro: 'Chrome ne peut pas utiliser le micro. Clique sur « Autoriser ».',
    absent: 'Aucun micro trouvé sur cet ordinateur.',
    refus: 'Deepgram ne répond pas. Vérifie Internet et ta clé.',
    coupe: 'La connexion est coupée. Essaie encore.',
    temps: 'Micro coupé après une minute.',
  };

  function dire(texte) {
    message.textContent = texte;
  }

  function finirDictee() {
    dictee.ecoute.annuler();
    dictee = null;
    montrerMicro(false);
  }

  function montrerMicro(allume) {
    micro.classList.toggle('allume', allume);
    texteMicro.textContent = allume ? 'Arrêter le micro' : 'Parler';
  }

  // Met à l'écran ce qui a été dicté, à partir du calcul d'avant la dictée.
  function placer(compris) {
    ({ elements, reponse } = dictee.avant);
    elements = elements.slice();
    if (compris.erreur || !compris.elements.length) return;
    // « plus 3 » continue le calcul d'avant. « 2 plus 3 » en commence un autre.
    const [premier, ...suite] = compris.elements;
    if (estOperation(premier)) {
      ajouterOperation(premier);
      if (reponse) return; // une erreur est affichée : on ne peut pas continuer
    } else {
      effacerTout();
      elements.push(premier);
    }
    elements.push(...suite);
  }

  function entendre(texte) {
    const compris = Mots.comprendre(texte);
    placer(compris);
    afficher();
    dire(texte ? '« ' + texte + ' »' : 'Je t\'écoute…');
    if (compris.egal || compris.ordre) {
      dictee.egal = dictee.egal || compris.egal;
      dictee.ecoute.arreter();
    }
  }

  function conclure(raison, texte) {
    const compris = Mots.comprendre(texte);
    const calculDemande = compris.egal || dictee.egal;
    placer(compris);
    dictee = null;
    montrerMicro(false);

    if (raison !== 'fini') {
      dire(MESSAGES[raison]);
    } else if (compris.ordre === 'efface') {
      effacerTout();
      dire('C\'est effacé.');
    } else if (compris.ordre === 'répète') {
      if (phrase) Voix.parler(phrase);
      dire(phrase ? '' : 'Il n\'y a rien à répéter.');
    } else if (compris.erreur || (calculDemande && estOperation(dernier()))) {
      dire('Je n\'ai pas compris « ' + texte + ' ». Essaie encore.');
    } else if (calculDemande) {
      dire('');
      egale();
    } else {
      dire(texte ? 'Clique sur « = » pour le résultat.' : 'Je n\'ai rien entendu.');
    }
    afficher();
  }

  function dicter() {
    if (dictee) return dictee.ecoute.arreter();
    const cle = lireCle();
    if (!cle) return ouvrirCle();
    Voix.seTaire();
    dire('Autorise le micro si Chrome te le demande.');
    dictee = { avant: { elements, reponse }, egal: false };
    montrerMicro(true);
    dictee.ecoute = Voix.ecouter({
      cle,
      surPret: () => dire('Je t\'écoute…'),
      surTexte: entendre,
      surFin: conclure,
    });
  }

  micro.addEventListener('click', dicter);

  // ----- La clé Deepgram : gardée dans ce navigateur seulement, jamais dans le code -----

  const NOM_CLE = 'calculatrice-cle-deepgram';
  const fenetre = document.getElementById('fenetre-cle');
  const champ = document.getElementById('cle');
  const erreurCle = document.getElementById('erreur-cle');

  function lireCle() {
    return localStorage.getItem(NOM_CLE);
  }

  function ouvrirCle() {
    if (dictee) finirDictee();
    champ.value = '';
    erreurCle.textContent = '';
    document.getElementById('supprimer-cle').hidden = !lireCle();
    fenetre.showModal();
  }

  document.getElementById('ma-cle').addEventListener('click', ouvrirCle);
  document.getElementById('annuler-cle').addEventListener('click', () => fenetre.close());
  document.getElementById('supprimer-cle').addEventListener('click', () => {
    localStorage.removeItem(NOM_CLE);
    fenetre.close();
    dire('La clé est supprimée de Chrome.');
  });
  document.getElementById('formulaire-cle').addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const cle = champ.value.trim();
    if (!/^[\w-]{20,}$/.test(cle)) {
      erreurCle.textContent = 'Cette clé n\'est pas complète. Copie-la encore une fois.';
      return;
    }
    localStorage.setItem(NOM_CLE, cle);
    fenetre.close();
    dire('Clé enregistrée. Clique sur « Parler ».');
  });
  // La clé ne reste pas dans la page une fois la fenêtre fermée.
  fenetre.addEventListener('close', () => { champ.value = ''; });

  // ----- La souris et le clavier -----

  for (const bouton of document.querySelectorAll('main button')) {
    // Un clic ne garde pas le bouton choisi : ensuite, Entrée veut toujours dire « = ».
    bouton.addEventListener('mousedown', (evenement) => evenement.preventDefault());
  }
  for (const touche of document.querySelectorAll('#touches button')) {
    touche.addEventListener('click', () => appuyer(touche.textContent));
  }

  document.addEventListener('keydown', (evenement) => {
    if (evenement.ctrlKey && !evenement.altKey) return;
    if (evenement.metaKey || fenetre.open) return;
    // Entrée sur « Parler » ou « Ma clé » appuie sur ce bouton, pas sur « = ».
    if (evenement.key === 'Enter' && evenement.target.closest('.outil')) return;
    if (appuyer(TOUCHES_CLAVIER[evenement.key] || evenement.key)) evenement.preventDefault();
  });

  afficher();
})();
