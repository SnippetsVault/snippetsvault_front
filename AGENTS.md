# SnippetsVault Frontend - Agent Context

This document outlines the coding standards, project structure, and technical preferences for the SnippetsVault frontend.

## 🛠 Tech Stack
- **Framework**: Angular 20.1.1
- **Styling**: TailwindCSS 4.1.11 (Utility-first, Dark mode support)
- **Node**: Node.js environment
- **State Management**: RxJS (Subscriptions via `AsyncPipe` or manual `ngOnDestroy`), Service-based state.

## 📝 Coding Standards

### 1. Components
- **Standalone**: All components MUST be `standalone: true`.
- **Imports**: Explicitly import dependencies (CommonModule, Pipes, Components) in the `imports` array.
- **Control Flow**: Use the NEW Angular control flow syntax (`@if`, `@for`, `@switch`) exclusively. DO NOT use `*ngIf` or `*ngFor`.
- **Structure**: Separate `.ts` and `.html` files. Avoid inline templates for complex views.

### 2. Styling (Tailwind)
- Use standard Tailwind utility classes explicitly in HTML.
- Support **Dark Mode** using the `dark:` prefix/variant.
- Use arbitrary values `[]` sparingly; prefer theme tokens if available.
- Icons: Use `mdi` (Material Design Icons) classes (e.g., `mdi mdi-home`).

### 3. Architecture
- **Services**: Use `providedIn: 'root'` for singleton services.
- **Dependency Injection**: Constructor-based injection is preferred (`constructor(private service: Service) {}`).
- **Data Flow**:
  - Use `Observables` for async data.
  - Use `AsyncPipe` in templates where possible to handle subscriptions automatically.
  - For manual subscriptions, ALWAYS implement `OnDestroy` and unsubscribe.

### 4. Git Structure
- This folder (`snippetsvault_front`) is a standalone Git repository.
- Run `ng test` or `ng build` relative to the `angular` directory.

## 📂 Project Structure
- `src/app/pages`: Top-level route components (Views).
- `src/app/components`: Reusable UI components.
- `src/app/services`: Business logic and API calls.
- `src/app/models`: TypeScript interfaces and types.
- `src/app/layouts`: Main layout wrappers (Sidebar, Header).
