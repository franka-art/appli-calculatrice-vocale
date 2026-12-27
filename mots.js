// Les mots seuls : change une phrase dictée en calcul, et un calcul en phrase à lire.
// Ne touche ni à la page, ni au micro.
(function (racine) {
  'use strict';

  const NOMBRES = {
    zéro: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8,
    neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
    vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60,
  };
  const MULTIPLES = {
    cent: 100, cents: 100, mille: 1e3, million: 1e6, millions: 1e6, milliard: 1e9, milliards: 1e9,
  };
  const OPERATIONS = {
    plus: '+', '+': '+', moins: '−', '-': '−', '−': '−',
    fois: '×', x: '×', '×': '×', '*': '×', '÷': '÷', '/': '÷',
  };
  const NOMS = { '+': 'plus', '−': 'moins', '×': 'fois', '÷': 'divisé par' };
  // Mots sans importance pour le calcul.
  const IGNORES = new Set(['et', 'euh', 'alors', 'combien', 'font', 'fait', 'ça', 'calcule', 'est']);
  const CHIFFRES_MAX = 12;

  function decouper(texte) {
    return texte
      .normalize('NFC')
      .toLowerCase()
      .replace(/(\p{L})-(?=\p{L})/gu, '$1 ') // vingt-trois
      .replace(/(multiplié|multiplie|multiplier)e?s? par/g, ' × ')
      .replace(/(divisé|divise|diviser)e?s? par/g, ' ÷ ')
      .match(/\d+(?:[.,]\d+)?|\p{L}+|[-+−×÷*/=]/gu) || [];
  }

  // Lit un nombre entier à partir de ses mots. Rend null si les mots ne vont pas ensemble.
  function lireEntier(mots) {
    let total = 0;
    let bloc = null;
    let chiffres = false; // le dernier mot était écrit en chiffres
    for (const mot of mots) {
      if (mot in MULTIPLES) {
        const multiple = MULTIPLES[mot];
        if (multiple === 100) {
          if (bloc !== null && (bloc < 1 || bloc > 9)) return null;
          bloc = (bloc ?? 1) * 100;
        } else {
          total += (bloc ?? 1) * multiple;
          bloc = null;
        }
        chiffres = false;
      } else if (/^\d+$/.test(mot)) {
        if (chiffres && mot.length === 3 && bloc > 0) bloc = bloc * 1000 + Number(mot); // 1 234
        else if (bloc === null) bloc = Number(mot);
        else return null;
        chiffres = true;
      } else {
        const valeur = NOMBRES[mot];
        const reste = (bloc ?? 0) % 100;
        if (bloc === null) bloc = valeur;
        else if (valeur === 20 && reste === 4) bloc += 76; // quatre-vingts
        else if (valeur > 0 && bloc > 0 && reste === 0) bloc += valeur;
        else if (valeur > 0 && valeur < 10 && reste >= 20 && reste % 10 === 0) bloc += valeur;
        else if (valeur >= 10 && valeur < 20 && (reste === 60 || reste === 80)) bloc += valeur;
        else if (valeur >= 7 && valeur < 10 && reste % 10 === 0 && reste >= 10) bloc += valeur;
        else if (valeur >= 7 && valeur < 10 && (reste === 70 || reste === 90)) bloc += valeur;
        else return null;
        chiffres = false;
      }
    }
    return String(total + (bloc ?? 0));
  }

  // Après la virgule : « zéro cinq » donne 05, « vingt-cinq » donne 25, « un quatre » donne 14.
  function lireDecimales(mots) {
    const valeurs = mots.map((mot) => (/^\d+$/.test(mot) ? mot : String(NOMBRES[mot] ?? mot)));
    if (valeurs.every((v) => /^\d$/.test(v))) return valeurs.join('');
    let zeros = '';
    while (mots.length && valeurs[zeros.length] === '0') {
      zeros += '0';
      mots = mots.slice(1);
    }
    if (mots.length === 1 && /^\d+$/.test(mots[0])) return zeros + mots[0];
    const entier = lireEntier(mots);
    return entier === null ? null : zeros + entier;
  }

  function lireNombre(mots) {
    if (mots.length === 1 && /^\d+[.,]\d+$/.test(mots[0])) return mots[0].replace('.', ',');
    const virgule = mots.findIndex((mot) => mot === 'virgule' || mot === 'point');
    if (mots.some((mot) => /[.,]/.test(mot))) return null;
    if (virgule === -1) return lireEntier(mots);
    const apres = mots.slice(virgule + 1);
    if (!apres.length || apres.includes('virgule') || apres.includes('point')) return null;
    const entier = virgule === 0 ? '0' : lireEntier(mots.slice(0, virgule));
    const decimales = lireDecimales(apres);
    return entier === null || decimales === null ? null : entier + ',' + decimales;
  }

  // Rend { elements, egal, ordre, erreur }.
  // « elements » : nombres (« 12,5 ») et opérations, comme dans app.js.
  function comprendre(texte) {
    const compris = { elements: [], egal: false, ordre: null, erreur: false };
    let nombre = [];
    const finirNombre = () => {
      if (!nombre.length) return;
      const lu = lireNombre(nombre);
      if (lu === null || lu.replace(/\D/g, '').length > CHIFFRES_MAX) compris.erreur = true;
      else compris.elements.push(lu);
      nombre = [];
    };

    for (const mot of decouper(texte)) {
      if (/^(effacer?|efface[sz]?|annuler?)$/.test(mot)) return { ...compris, ordre: 'efface', erreur: false };
      if (/^(répéter?|répète[sz]?|répétez)$/.test(mot)) return { ...compris, ordre: 'répète', erreur: false };
      if (/^(égal|égale|égales|égalent|égaux|=)$/.test(mot)) {
        compris.egal = true;
        break;
      }
      if (mot in OPERATIONS) {
        finirNombre();
        const precedent = compris.elements[compris.elements.length - 1];
        if (precedent in NOMS) compris.erreur = true;
        compris.elements.push(OPERATIONS[mot]);
      } else if (mot in NOMBRES || mot in MULTIPLES || mot === 'virgule' || mot === 'point' || /^\d/.test(mot)) {
        nombre.push(mot);
      } else if (!IGNORES.has(mot)) {
        compris.erreur = true;
      }
    }
    finirNombre();
    if (compris.egal && compris.elements[compris.elements.length - 1] in NOMS) compris.erreur = true;
    return compris;
  }

  // Un long résultat est arrondi pour l'oreille : « environ 0,333 ».
  function direResultat(resultat) {
    const texte = resultat.replace(/\s/g, '');
    const [, decimales = ''] = texte.split(',');
    if (decimales.length <= 3) return texte.replace('−', 'moins ');
    const valeur = Number(texte.replace('−', '-').replace(',', '.'));
    const regle = Math.abs(valeur) < 0.01 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: 3 };
    return 'environ ' + valeur.toLocaleString('fr-FR', { ...regle, useGrouping: false }).replace(/[-−]/, 'moins ');
  }

  // « 2 plus 3 fois 4 égale 14 »
  function dire(elements, reponse) {
    if (reponse.erreur) return reponse.erreur;
    const calcul = elements.map((e) => NOMS[e] || (typeof e === 'object' ? direResultat(e.resultat) : e));
    return calcul.join(' ') + ' égale ' + direResultat(reponse.resultat);
  }

  const Mots = { comprendre, dire };
  if (typeof module === 'object' && module.exports) module.exports = Mots;
  else racine.Mots = Mots;
})(globalThis);
