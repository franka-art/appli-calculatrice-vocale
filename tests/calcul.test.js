'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculer } = require('../calcul.js');

const resultats = {
  '2 + 3 × 4': '14',
  '10 − 2 × 3 − 1': '3',
  '8 ÷ 2 × 4': '16',
  '0,1 + 0,2': '0,3',
  '0.1+0.2': '0,3',
  '6*7/2-1': '20',
  '1234,5': '1 234,5',
  '1234567 × 2': '2 469 134',
  '2 − 5': '−3',
  '5 − 5': '0',
  '0 ÷ 5': '0',
  '1 ÷ 3': '0,3333333333',
  '2 ÷ 3': '0,6666666667',
  '1 ÷ 3 × 3': '1',
  '1 ÷ 900000000': '0,000000001111111111',
  '0,99999999999': '1',
  '5,': '5',
  '999999999999999': '999 999 999 999 999',
};
for (const [calcul, attendu] of Object.entries(resultats)) {
  test(`${calcul} = ${attendu}`, () => {
    assert.equal(calculer(calcul).resultat.replace(/\s/g, ' '), attendu);
  });
}

const erreurs = {
  '5 ÷ 0': 'Impossible de diviser par zéro',
  '0 ÷ 0,0': 'Impossible de diviser par zéro',
  '1 + 5 ÷ 0 × 2': 'Impossible de diviser par zéro',
  '999999999999 × 999999999999': 'Résultat trop grand',
  '0,000001 × 0,000001': 'Résultat trop petit',
  '': 'Calcul incomplet',
  '2 +': 'Calcul incomplet',
  'alert(1)': 'Calcul incomplet',
};
for (const [calcul, attendu] of Object.entries(erreurs)) {
  test(`« ${calcul} » : ${attendu}`, () => assert.deepEqual(calculer(calcul), { erreur: attendu }));
}

test('on peut continuer avec le résultat exact', () => {
  assert.equal(calculer(calculer('1 ÷ 3').exact + '× 3').resultat, '1');
  assert.equal(calculer(calculer('0 − 1 ÷ 3').exact + '÷ 2 + 1').resultat, '0,8333333333');
});
