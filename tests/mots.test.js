'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { comprendre, dire } = require('../mots.js');
const { calculer } = require('../calcul.js');

const phrases = {
  '2 plus 3 fois 4 égal': '2 + 3 × 4',
  'Deux plus trois fois quatre, égale.': '2 + 3 × 4',
  '2 + 3 x 4 =': '2 + 3 × 4',
  '10 divisé par 4 égal': '10 ÷ 4',
  'dix multiplié par deux égal': '10 × 2',
  '5-3 égal': '5 − 3',
  'combien font 8 moins 5 égal': '8 − 5',
  '2 virgule 5 plus 1,5 égal': '2,5 + 1,5',
  'trois virgule zéro cinq égal': '3,05',
  '3 virgule 1 4 égal': '3,14',
  'zéro virgule vingt-cinq égal': '0,25',
  '1 234 plus 1 égal': '1234 + 1',
  '3 millions égal': '3000000',
  'vingt et un égal': '21',
  'soixante et onze égal': '71',
  'soixante-dix-sept égal': '77',
  'quatre-vingts égal': '80',
  'quatre-vingt-dix-neuf égal': '99',
  'cent quatre-vingt-un égal': '181',
  'dix-huit égal': '18',
  'deux cent cinquante mille trois cents égal': '250300',
  'mille neuf cent quatre-vingt-dix-huit égal': '1998',
  'moins 5 plus 3 égal': '− 5 + 3',
};
for (const [phrase, attendu] of Object.entries(phrases)) {
  test(`« ${phrase} » : ${attendu}`, () => {
    const compris = comprendre(phrase);
    assert.equal(compris.erreur, false);
    assert.equal(compris.egal, true);
    assert.equal(compris.elements.join(' '), attendu);
  });
}

for (const phrase of ['2 plus égal', '2 plus fois 3 égal', 'bonjour 2 égal', '20 4 égal', '1234567890123 égal', '2 virgule égal']) {
  test(`« ${phrase} » n'est pas compris`, () => assert.equal(comprendre(phrase).erreur, true));
}

test('sans « égal », le calcul attend', () => assert.equal(comprendre('2 plus 3').egal, false));
test('les ordres', () => {
  assert.equal(comprendre('Efface.').ordre, 'efface');
  assert.equal(comprendre('2 plus efface tout').ordre, 'efface');
  assert.equal(comprendre('Répète !').ordre, 'répète');
});

const lire = (texte) => dire(texte.split(' '), calculer(texte));
test('la phrase à lire', () => {
  assert.equal(lire('2 + 3 × 4'), '2 plus 3 fois 4 égale 14');
  assert.equal(lire('2 − 5'), '2 moins 5 égale moins 3');
  assert.equal(lire('1234567 × 2'), '1234567 fois 2 égale 2469134');
  assert.equal(lire('0,1 + 0,2'), '0,1 plus 0,2 égale 0,3');
  assert.equal(lire('1 ÷ 3'), '1 divisé par 3 égale environ 0,333');
  assert.equal(lire('1 ÷ 3000'), '1 divisé par 3000 égale environ 0,00033');
  assert.equal(lire('5 ÷ 0'), 'Impossible de diviser par zéro');
});
