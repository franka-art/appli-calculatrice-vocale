// Réunit la page, le style et les scripts dans un seul fichier, à poser sur le Bureau.
// Usage : node outils/fichier-unique.js <fichier de sortie>
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const lire = (nom) => fs.readFileSync(path.join(__dirname, '..', nom), 'utf8');
const page = lire('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, nom) => `<style>\n${lire(nom)}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, nom) => `<script>\n${lire(nom)}</script>`);
fs.writeFileSync(process.argv[2], page);
