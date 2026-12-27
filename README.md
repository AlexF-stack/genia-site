# GenIA, les e-books « Maîtrise l'IA »

Site statique dans `public/`, livraison des PDF dans `api/livres.js`.

## Vente automatique
Sans ces réglages, le bouton d'achat ouvre WhatsApp.

1. Vercel, Storage : créer un Blob **privé** lié au projet, y déposer `livres/junior.pdf`, `livres/college.pdf`, `livres/etudiant.pdf`, `livres/pro.pdf`, et les versions anglaises `livres/en-junior.pdf`, `livres/en-college.pdf`, `livres/en-etudiant.pdf`, `livres/en-pro.pdf`.
2. Vercel, Environment Variables : `FEDAPAY_SECRET_KEY` seule (FedaPay), ou les trois clés Kkiapay `KKIAPAY_PUBLIC_KEY`, `KKIAPAY_PRIVATE_KEY`, `KKIAPAY_SECRET_KEY`. Si les deux sont réglés, FedaPay est utilisé.
3. Essai : dans un déploiement Preview, ajouter `FEDAPAY_SANDBOX=1` (ou `KKIAPAY_SANDBOX=1`) avec les clés de test. Ce mode est ignoré en production.

Les prix sont à deux endroits : `api/livres.js` et `public/js/commande.js`. Chaque combinaison de livres doit garder un total unique.

**Ce dépôt est public : ne jamais y mettre les PDF complets ni les clés.**

## Assistant
Le robot répond avec des réponses préparées (`public/js/bot.js`). Les questions libres vont à une vraie IA, sauf sur la page enfants, qui garde les réponses préparées. Deux voies :

- **Vercel AI Gateway** : ajouter une carte, puis régler `ASSISTANT_MODELE` (identifiant `fournisseur/modele`).
- **Service compatible OpenAI, sans carte** (Groq par exemple) : `ASSISTANT_URL`, `ASSISTANT_CLE`, `ASSISTANT_MODELE`. Ne pas utiliser la clé gratuite de Gemini : ses conditions excluent les sites que des mineurs peuvent visiter.

`ASSISTANT_MAX_JOUR` limite les réponses par jour et par instance (500 par défaut). Le vrai plafond se règle chez le fournisseur.

## Anglais
Les pages anglaises sont dans `public/en/`, produites par `en.py` à partir de `pages.py`.

## Référencement
Titres, descriptions, données structurées, `sitemap.xml` et `robots.txt` sont générés par `pages.py`. Après la mise en ligne, déclarer le site dans Google Search Console et envoyer le sitemap.

## Fichiers à déposer dans le Blob privé

En plus des PDF : `livres/agent.pdf`, `livres/vente.pdf`, `livres/entreprise.html`, `livres/securite.html`.
Le panier voyage dans `partnerId` (`genia.pro.agent`) et le montant payé doit être égal au prix des produits nommés.

## Cloudflare
Le site public est servi par Cloudflare : https://www.geniaproject.workers.dev. `cf/worker.js` remplace les fonctions de `api/`, `cf/manifeste.json` liste les fichiers envoyés. Réglages : secrets `FEDAPAY_SECRET_KEY` et `DOSSIER`, variables `MODE=production` et `MODELE`, liaisons `ASSETS`, `AI` et `LIMITE`.
