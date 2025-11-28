# Lignes directrices du dépôt

## Structure du projet et organisation des modules

- Services racine : `angular/` pour le frontend Angular 20 (TailwindCSS, Karma/Jasmine), `symfony/` pour l’API Symfony
  7, `docker-compose.dev.yml` pour lancer les deux ensemble.
- Angular : le code de l’app est dans `angular/src/app` (dossiers par fonctionnalités recommandés), les
  composants/utilitaires partagés dans `angular/src/app/shared`, les configurations d’environnement dans
  `angular/src/environments`, les assets statiques dans `angular/public`.
- Symfony : code HTTP/kernel dans `symfony/src`, templates dans `symfony/templates`, migrations dans
  `symfony/migrations`, tests API/fonctionnels dans `symfony/tests`.

## Commandes de build, test et développement

- Démarrer le stack complet avec Docker : `docker-compose -f docker-compose.dev.yml up -d` (frontend sur :4200, backend
  sur le port par défaut de Symfony/service exposé).
- Angular en local : `cd angular && npm install`, puis `npm run start` pour le serveur de dev, `npm run build` pour le
  bundle de prod, `npm run watch` pour des builds incrémentaux.
- Tests Angular : `cd angular && npm test` (Karma/Jasmine) ; ajouter `-- --watch=false` pour les exécutions CI ou
  `--code-coverage` pour générer la couverture.
- Mise en place Symfony : `cd symfony && composer install` ; lancer `symfony serve -d` (ou votre serveur PHP préféré)
  pour l’API locale ; vider le cache avec `php bin/console cache:clear`.
- Tests Symfony : `cd symfony && ./vendor/bin/phpunit`.

## Style de code et conventions de nommage

- TypeScript/Angular : indentation 2 espaces, privilégier les schémas Angular CLI ; fichiers de composants/services en
  PascalCase (ex. `snippet-list.component.ts`), sélecteurs en kebab-case (`app-snippet-card`). Garder des modules
  cohérents et utiliser `shared/` pour l’UI réutilisable ou les pipes.
- PHP/Symfony : PSR-12, espaces de noms sous `App\\` ; services dans `src/` avec injection par constructeur ; fichiers
  Twig en kebab-case.
- Styles : privilégier les classes utilitaires Tailwind ; isoler les styles spécifiques aux composants plutôt que des
  overrides globaux.

## Règles spécifiques pour les prompts et contributions IA

- Toujours tenir compte de la manière dont l’application est déjà développée et structurée (Angular 20 + Symfony 7,
  organisation des dossiers, services existants, patterns du code).
- Ne pas ajouter de commentaires dans le code généré.
- Réutiliser au maximum les services, utilitaires et composants existants avant d’introduire de nouvelles abstractions.
- Conserver strictement le design system déjà présent (classes Tailwind, composants partagés, conventions UI) pour toute
  évolution UI/UX.
- Internationalisation (i18n) obligatoire : tout texte/fragments FR ou EN ajouté lors de la création/modification d’un
  composant doit être ajouté dans les fichiers de traduction YAML (`angular/public/i18n/fr/*.fr.yaml`,
  `angular/public/i18n/en/*.en.yaml`) et référencé via des clés de traduction dans les composants/templates (aucune
  chaîne en dur). Garder les locales synchronisées et respecter la convention de clés existante (scopes par
  page/feature/composant).

## Lignes directrices pour les tests

- Ajouter des `*.spec.ts` à côté des composants/services Angular ; couvrir les états de rendu, les contrats
  input/output, et les appels HTTP avec des spies.
- Symfony : placer les tests fonctionnels dans `tests/` ; mocker les services externes ; garder des fixtures
  déterministes.
- Pour toute nouvelle fonctionnalité, fournir a minima un smoke test couvrant le parcours utilisateur principal ;
  s’assurer que `npm test -- --watch=false` et `./vendor/bin/phpunit` passent avant d’ouvrir une PR.

## Lignes directrices pour les commits et Pull Requests

- Suivre l’historique existant : résumés courts et à l’impératif (souvent en français), par exemple
  `Ajouter un indicateur de chargement`. Garder le sujet sous ~72 caractères.
- Les branches/PR doivent inclure : une description du périmètre/objectif, un lien vers l’ID d’issue si disponible, et
  des captures/GIFs pour les changements UI.
- Indiquer dans la description de la PR les commandes de test exécutées. Garder des commits focalisés ; préférer des
  changements petits et facilement révisables.

## Sécurité et configuration

- Ne pas committer de secrets ; conserver les overrides d’environnement dans `angular/.env` ou `symfony/.env.local` (
  ignorés par git). Faire tourner toute clé divulguée immédiatement.
- Lors de changements touchant à l’authentification (JWT, OAuth, 2FA), coordonner les évolutions entre `angular/` et
  `symfony/` pour maintenir des flux synchronisés.
