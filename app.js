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
    if (/^[0-9,]$/.test(touche)) ajouterChiffre(touche);
    else if (estOperation(touche)) ajouterOperation(touche);
    else if (touche === '=') egale();
    else if (touche === '←') effacerDernier();
    else if (touche === 'C') effacerTout();
    else return false;
    afficher();
    return true;
  }

  for (const bouton of document.querySelectorAll('button')) {
    // Un clic ne doit pas laisser de cadre autour du bouton quand on tape ensuite au clavier.
    bouton.addEventListener('mousedown', (evenement) => evenement.preventDefault());
    bouton.addEventListener('click', () => appuyer(bouton.textContent));
  }

  document.addEventListener('keydown', (evenement) => {
    if (evenement.ctrlKey && !evenement.altKey) return;
    if (evenement.metaKey) return;
    if (appuyer(TOUCHES_CLAVIER[evenement.key] || evenement.key)) evenement.preventDefault();
  });

  afficher();
})();
