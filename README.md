# GenIA, les e-books « Maîtrise l'IA »

Site statique dans `public/`, livraison des PDF dans `api/livres.js`.

## Vente automatique
Sans ces réglages, le bouton d'achat ouvre WhatsApp.

1. Vercel, Storage : créer un Blob **privé** lié au projet, y déposer `livres/junior.pdf`, `livres/college.pdf`, `livres/etudiant.pdf`, `livres/pro.pdf`.
2. Vercel, Environment Variables : `KKIAPAY_PUBLIC_KEY`, `KKIAPAY_PRIVATE_KEY`, `KKIAPAY_SECRET_KEY`.
3. Essai : dans un déploiement Preview, ajouter `KKIAPAY_SANDBOX=1` avec les clés de test. Ce mode est ignoré en production.

Les prix sont à deux endroits : `api/livres.js` et `public/js/commande.js`. Chaque combinaison de livres doit garder un total unique.

**Ce dépôt est public : ne jamais y mettre les PDF complets ni les clés.**
