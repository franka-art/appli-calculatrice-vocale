# Calculatrice vocale

Une calculatrice simple, en français, qui marche sur ordinateur et sans Internet.
La voix sera ajoutée dans un deuxième temps.

## Avec qui tu travailles

Franka ne sait pas coder et utilise un ordinateur Windows.

- Réponds en français facile, avec des phrases courtes et sans jargon. Si un mot technique est nécessaire, explique-le.
- Fais toi-même le travail technique. Ne demande pas à Franka de taper des commandes ou de modifier du code.
- Quand un choix change ce que Franka verra, pose une seule question, avec ton conseil.
- Après chaque changement, dis ce qui a changé et comment l'essayer, étape par étape.

## Étape 1 : la calculatrice (étape actuelle)

À faire :

- Les quatre opérations : + − × ÷.
- Les chiffres 0 à 9, la virgule, « = », « C » (tout effacer) et « ← » (effacer le dernier caractère).
- L'utilisation à la souris et au clavier : chiffres, virgule ou point, + - * /, Entrée, Retour arrière, Échap.

À ne pas faire, sauf si Franka le demande :

- Pas d'historique des calculs.
- Pas de pourcentages, de racines ni de fonctions scientifiques.
- Pas de compte, de publicité, de statistiques ni d'autre langue.
- Pas de micro ni de lecture à voix haute avant l'étape 2.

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
- Couleurs validées par Franka : pourtour rose (`#ff8fb8`), opérations en bleu (`#1d5fe0`), chiffres et virgule en noir (`#161616`), « = » en rose, « C » et « ← » en gris. Ne pas les changer sans demander.
- Tous les textes sont en français, messages d'erreur compris.
- Chaque bouton a un nom lisible par un lecteur d'écran (« plus », « divisé par », « effacer tout »).

## Technique

- Une page web en HTML, CSS et JavaScript simples, sans framework, sans bibliothèque et sans étape de construction.
- Franka doit pouvoir l'ouvrir d'un double-clic sur `index.html`, dans Edge ou Chrome. Ne pas utiliser de modules JavaScript (`type="module"`) : ils sont bloqués quand la page est ouverte ainsi.
- Tout marche sans Internet : aucun lien vers un CDN, une police ou une image en ligne.
- Fichiers :
  - `index.html` : la page
  - `style.css` : l'apparence
  - `calcul.js` : le calcul seul, sans toucher à la page
  - `app.js` : les boutons, le clavier et l'écran
  - `tests/` : les tests de `calcul.js`, lancés avec `node --test`
- `calcul.js` reçoit un calcul sous forme de texte et rend un résultat ou une erreur. L'étape 2 utilisera la même fonction pour la voix.

## Étape 2 : la voix (plus tard)

Ne pas commencer avant que Franka dise que l'étape 1 est bonne.

Franka veut les deux :

1. Dicter le calcul (« douze plus trois »).
2. Entendre le résultat, lu en français.

La voix doit aussi marcher **sans Internet**. Points à savoir (vérifiés en décembre 2026, à revérifier au début de l'étape 2) :

- **Lire le résultat** : `speechSynthesis`, en choisissant une voix française avec `localService === true`. Les autres voix peuvent passer par Internet.
- **Dicter le calcul** : c'est le point difficile. Par défaut, la reconnaissance vocale du navigateur peut envoyer le son sur Internet.
  - Le mode local existe (`processLocally = true`), avec un téléchargement unique par langue. Dans Edge, il est encore en test et le français n'est pas dans la liste. Dans Chrome, le français reste à vérifier avec `SpeechRecognition.available()`.
  - Autre piste : un moteur local comme Vosk, avec un modèle français. Il faudra peut-être une autre façon d'ouvrir l'application que le double-clic.
- Faire d'abord un petit essai sur l'ordinateur de Franka, Internet coupé, avant de choisir.
- Ne jamais passer en ligne sans le dire. Si la voix ne marche pas, la calculatrice reste utilisable avec les boutons.
- Montrer le calcul compris à l'écran, pour que Franka puisse le vérifier.

## Avant de dire « c'est fini »

- Les tests de calcul passent, dont tous les exemples de ce fichier.
- La page a été essayée dans un vrai navigateur, à la souris et au clavier, sans Internet.
- Le dépôt est public : aucune information personnelle (e-mail, mot de passe, clé) dans les fichiers.
