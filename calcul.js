// Le calcul seul : reçoit un calcul en texte, rend un résultat ou une erreur.
// Les nombres sont gardés en fractions exactes, donc sans erreur d'arrondi.
(function (racine) {
  'use strict';

  const DECIMALES = 10;
  const CHIFFRES_MAX = 15;

  function pgcd(a, b) {
    if (a < 0n) a = -a;
    while (b) [a, b] = [b, a % b];
    return a;
  }

  // Une fraction : n / d, simplifiée, avec d toujours positif.
  function fraction(n, d) {
    if (d < 0n) [n, d] = [-n, -d];
    const diviseur = pgcd(n, d);
    return { n: n / diviseur, d: d / diviseur };
  }

  function lireNombre(texte) {
    const [entier, decimales = ''] = texte.split('.');
    return fraction(BigInt(entier + decimales), 10n ** BigInt(decimales.length));
  }

  // Découpe « 2 + 3 × 4 » en nombres et opérations. Rend null si le calcul est mal écrit.
  function decouper(texte) {
    const propre = texte
      .replace(/\s/g, '')
      .replace(/,/g, '.')
      .replace(/-/g, '−')
      .replace(/\*/g, '×')
      .replace(/\//g, '÷');
    if (!/^−?\d+\.?\d*([+−×÷]\d+\.?\d*)*$/.test(propre)) return null;
    const negatif = propre.startsWith('−');
    const nombres = propre.match(/\d+\.?\d*/g).map(lireNombre);
    if (negatif) nombres[0].n = -nombres[0].n;
    const operations = propre.slice(negatif ? 1 : 0).match(/[+−×÷]/g) || [];
    return { nombres, operations };
  }

  function espacerMilliers(entier) {
    return entier.replace(/\B(?=(\d{3})+$)/g, '\u202f');
  }

  // Écrit une fraction à la française. Rend null si elle est trop petite pour l'écran.
  function ecrire({ n, d }) {
    const positif = n < 0n ? -n : n;
    const entier = positif / d;
    let decimales = Math.min(DECIMALES, CHIFFRES_MAX - String(entier).length);
    if (entier === 0n && n !== 0n) {
      let zeros = 0;
      while (positif * 10n ** BigInt(zeros + 1) < d) {
        zeros += 1;
        if (zeros >= DECIMALES) return null;
      }
      decimales += zeros;
    }
    const echelle = 10n ** BigInt(decimales);
    const arrondi = (positif * echelle * 2n + d) / (d * 2n);
    const partieEntiere = espacerMilliers(String(arrondi / echelle));
    const partieDecimale = String(arrondi % echelle).padStart(decimales, '0').replace(/0+$/, '');
    return (n < 0n ? '−' : '') + partieEntiere + (decimales && partieDecimale ? ',' + partieDecimale : '');
  }

  // Rend { resultat, exact } ou { erreur }.
  // « resultat » est à afficher. « exact » est le même nombre sans arrondi (par
  // exemple « 1÷3 ») : on le met au début du calcul suivant pour continuer.
  function calculer(texte) {
    const calcul = decouper(texte);
    if (!calcul) return { erreur: 'Calcul incomplet' };

    // × et ÷ d'abord : il ne reste que des termes à additionner.
    const termes = [calcul.nombres[0]];
    for (let i = 0; i < calcul.operations.length; i += 1) {
      const nombre = calcul.nombres[i + 1];
      const operation = calcul.operations[i];
      if (operation === '+') {
        termes.push(nombre);
      } else if (operation === '−') {
        termes.push({ n: -nombre.n, d: nombre.d });
      } else {
        if (operation === '÷' && nombre.n === 0n) {
          return { erreur: 'Impossible de diviser par zéro' };
        }
        const gauche = termes.pop();
        termes.push(
          operation === '×'
            ? fraction(gauche.n * nombre.n, gauche.d * nombre.d)
            : fraction(gauche.n * nombre.d, gauche.d * nombre.n)
        );
      }
    }
    const total = termes.reduce((a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d));

    const positif = total.n < 0n ? -total.n : total.n;
    if (positif >= total.d * 10n ** BigInt(CHIFFRES_MAX)) return { erreur: 'Résultat trop grand' };
    const resultat = ecrire(total);
    if (resultat === null) return { erreur: 'Résultat trop petit' };
    return { resultat, exact: String(total.n).replace('-', '−') + (total.d === 1n ? '' : '÷' + total.d) };
  }

  const Calcul = { calculer, espacerMilliers };
  if (typeof module === 'object' && module.exports) module.exports = Calcul;
  else racine.Calcul = Calcul;
})(globalThis);
