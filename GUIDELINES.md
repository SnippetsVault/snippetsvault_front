# Guidelines IA pour SnippetsVault Front

Ce document définit les règles, conventions et standards à respecter pour toute modification ou création de code dans le projet `snippetsvault_front`.
L'objectif est de maintenir une cohérence stricte avec l'existant et d'assurer une qualité de code optimale.

## 1. Stack Technique
- **Framework** : Angular 20+
  - Utilisation exclusive des **Standalone Components**.
  - Pas de NgModules (sauf exception rare et justifiée).
- **Styling** : Tailwind CSS (v4)
  - Configuration personnalisée via `@theme` dans `styles.css`.
  - Utilisation de CSS Variables natives pour le theming.
- **Langage** : TypeScript Strict.
- **Gestionnaire de paquets** : NPM.

## 2. Structure du Projet
L'architecture suit une organisation claire :
- **`src/app/components`** : Composants UI réutilisables, purement présentationnels (Dumb Components).
  - *Exemples* : `button`, `input`, `modal`, `table`, `dropdown`.
  - *Règle* : Vérifier TOUJOURS si un composant existe ici avant d'en créer un nouveau.
- **`src/app/layouts`** : Wrappers structurels de l'application.
  - *Exemples* : Sidebar, Header, AuthLayout.
- **`src/app/pages`** : Composants de haut niveau correspondant aux routes.
- **`src/app/sections`** : Blocs fonctionnels complexes utilisés dans les pages.
  - *Exemples* : `dashboard-billing-section`, `profile-settings-section`.
- **`src/app/services`** : Logique métier, états et communication API.
- **`src/app/models`** : Interfaces et Types TypeScript.

## 3. Design System & Styling
Le projet repose sur un système de design précis défini dans `src/styles.css`.

### Couleurs
**INTERDICTION** d'utiliser les couleurs par défaut de Tailwind (ex: `bg-blue-600` ou `text-red-500`) sauf si elles coincident exactement avec le thème.
Utiliser IMPÉRATIVEMENT les tokens sémantiques définis :
- **Marque (Brand)** : `brand-50`, `brand-500` (Primaire), `brand-600`, etc.
- **Gris (Neutres)** : `gray-25`, `gray-50` ... `gray-900`, `gray-950`.
- **États** : `success-*`, `error-*`, `warning-*`, `orange-*`.
- **Mode Sombre** : `gray-dark`, `border-white/5`, etc.

### Typographie
- Police : **Outfit**.
- Classes personnalisées : `text-theme-sm`, `text-title-xl`, etc. (Voir `styles.css` variables).

### Composants CSS
Des classes utilitaires complexes sont définies dans `@layer components` dans `styles.css`. Utilisez-les pour garantir la cohérence :
- Boutons : `.btn-custom-primary`, `.btn-custom-secondary`, `.btn-custom-danger`, `.btn-custom-success`.
- *Note* : Préférez utiliser le composant Angular `<app-button>` qui encapsule ces classes.

### Dark Mode
Tous les composants doivent supporter le mode sombre nativement via le préfixe `dark:`.
- *Pattern fréquent* : `bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700`.

## 4. Conventions de Code Angular

### Composants
- Déclaration :
```typescript
@Component({
  selector: 'app-nom-composant',
  standalone: true,
  imports: [CommonModule, ...],
  templateUrl: './nom-composant.component.html',
  styles: `` // ou styleUrl si nécessaire, mais préférer Tailwind
})
export class NomComposantComponent {}
```
- **Inputs/Outputs** : Utiliser les décorateurs standards `@Input()` et `@Output()`.
- **Signaux** : Encouragé pour la réactivité fine, mais la cohérence avec le reste du code (RxJS) prime.

### Nommage
- Fichiers : `kebab-case` (ex: `billing-card.component.ts`).
- Classes : `PascalCase` (ex: `BillingCardComponent`).
- Variables/Méthodes : `camelCase`.
- Constantes : `UPPER_SNAKE_CASE` (si globales).

## 5. Workflow de Développement pour l'IA
1. **Analyser** : Avant de coder, lire `styles.css` et explorer `src/app/components` pour identifier les briques existantes.
2. **Réutiliser** : Ne jamais réinventer un bouton, un input ou une modale. Importer les composants existants.
3. **Respecter** : Appliquer scrupuleusement les classes couleurs du projet (`brand-*`, `gray-*`).
4. **Nettoyer** : Pas de code mort, pas de `console.log` oubliés.
5. **Vérifier** : S'assurer que le code compile et que les imports sont corrects (chemins absolus ou relatifs cohérents).

---
*Ce fichier doit être consulté par l'IA au début de chaque tâche de modification front-end.*
