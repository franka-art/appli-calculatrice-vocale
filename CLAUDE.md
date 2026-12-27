# Calculatrice vocale

Une calculatrice simple, en français, pour ordinateur. On peut dicter le calcul et entendre le résultat.
Les boutons marchent sans Internet. La dictée utilise Internet (Deepgram).

## Avec qui tu travailles

Franka ne sait pas coder et utilise un ordinateur Windows.

- Réponds en français facile, avec des phrases courtes et sans jargon. Si un mot technique est nécessaire, explique-le.
- Fais toi-même le travail technique. Ne demande pas à Franka de taper des commandes ou de modifier du code.
- Quand un choix change ce que Franka verra, pose une seule question, avec ton conseil.
- Après chaque changement, dis ce qui a changé et comment l'essayer, étape par étape.

## La calculatrice

Ce qu'elle fait :

- Les quatre opérations : + − × ÷.
- Les chiffres 0 à 9, la virgule, « = », « C » (tout effacer) et « ← » (effacer le dernier caractère).
- L'utilisation à la souris et au clavier : chiffres, virgule ou point, + - * /, Entrée, Retour arrière, Échap.

À ne pas faire, sauf si Franka le demande :

- Pas d'historique des calculs.
- Pas de pourcentages, de racines ni de fonctions scientifiques.
- Pas de compte, de publicité, de statistiques ni d'autre langue.

## Règles de calcul

- × et ÷ passent avant + et − : `2 + 3 × 4 =` donne `14`.
- L'écran montre le calcul entier, pas seulement le dernier nombre.
- Affichage à la française : virgule pour les décimales, espace pour les milliers (`1 234,5`).
- Pas d'erreur d'arrondi visible : `0,1 + 0,2 =` donne `0,3`.
- Les nombres sont gardés en fractions exactes : `1 ÷ 3 =` puis `× 3 =` donne `1`.
- Diviser par zéro affiche « Impossible de diviser par zéro ». Jamais `NaN`, `Infinity` ou `undefined` à l'écran.
- Après « = », un chiffre commence un nouveau calcul, et une opération continue avec le résultat.
- Ne jamais utiliser `eval` ni `new Function` pour calculer.

## Style

- Simple et clair : un écran, des boutons, rien d'autre.
- Gros boutons, texte bien lisible, contrastes forts.
- Couleurs validées par Franka : pourtour rose (`#ff8fb8`), opérations en bleu (`#1d5fe0`), chiffres et virgule en noir (`#161616`), « = » et le bouton micro en rose, « C », « ← » et « Ma clé » en gris. Le bouton micro devient noir quand il écoute. Ne pas les changer sans demander.
- Tous les textes sont en français, messages d'erreur compris.
- Chaque bouton a un nom lisible par un lecteur d'écran (« plus », « divisé par », « effacer tout »).

## Technique

- Une page web en HTML, CSS et JavaScript simples, sans framework, sans bibliothèque et sans étape de construction.
- Franka doit pouvoir l'ouvrir d'un double-clic sur `index.html`, dans Edge ou Chrome. Ne pas utiliser de modules JavaScript (`type="module"`) : ils sont bloqués quand la page est ouverte ainsi.
- Tout marche sans Internet, sauf la dictée : aucun lien vers un CDN, une police ou une image en ligne.
- Fichiers :
  - `index.html` : la page
  - `style.css` : l'apparence
  - `calcul.js` : le calcul seul, sans toucher à la page
  - `mots.js` : change une phrase dictée en calcul, et un calcul en phrase à lire, sans toucher à la page
  - `voix.js` : le micro, Deepgram et la voix de l'ordinateur
  - `app.js` : les boutons, le clavier, la dictée, la clé et l'écran
  - `tests/` : les tests de `calcul.js` et `mots.js`, lancés avec `node --test`
  - `essais/test-deepgram.html` : la petite page qui a servi à tester la clé
  - `outils/fichier-unique.js` : réunit tout dans un seul fichier, à poser sur le Bureau de Franka
- `calcul.js` reçoit un calcul sous forme de texte et rend un résultat ou une erreur. La dictée utilise la même fonction que les boutons.

## La voix

Choix de Franka :

- Un clic sur le bouton micro avant chaque calcul. Pas d'écoute permanente.
- Le résultat arrive quand Franka dit « égal ». Le micro se coupe alors.
- L'application lit tout le calcul (« 2 plus 3 fois 4 égale 14 »), après la dictée et aussi après les boutons.
- Voix de femme, vitesse normale : celle de l'ordinateur (`speechSynthesis`).
- Ordres : « efface » et « répète ».

Règles :

- La dictée utilise l'API Deepgram (`nova-3`, `language=fr`), avec `mip_opt_out=true`. Franka l'a choisie pour apprendre à utiliser une API avec une clé.
- **La clé n'est jamais dans le code, sur GitHub, dans le chat ou dans une capture d'écran.** Franka la colle dans l'application. Elle est gardée dans le `localStorage` de son navigateur.
- La règle `Content-Security-Policy` de `index.html` permet seulement de parler à Deepgram. Ne pas l'élargir sans raison.
- Le micro se coupe seul après une minute, pour ne pas user le crédit.
- Attendre les derniers mots de Deepgram avant de calculer : les mots provisoires peuvent changer.
- Si une phrase n'est pas comprise, le dire. Ne jamais deviner un calcul.
- « plus 3 » continue avec le résultat d'avant. « 2 plus 3 » commence un nouveau calcul.
- Un long résultat est arrondi à l'oreille (« environ 0,333 »), pas à l'écran.
- Sans clé, sans micro ou sans Internet, les boutons marchent toujours.

## Avant de dire « c'est fini »

- Les tests de calcul passent, dont tous les exemples de ce fichier.
- La page a été essayée dans un vrai navigateur, à la souris et au clavier, sans Internet. La dictée a été essayée, au moins avec un faux Deepgram.
- Le dépôt est public : aucune information personnelle (e-mail, mot de passe, clé) dans les fichiers.
