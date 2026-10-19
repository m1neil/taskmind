# Taskmind

React + Vite application organized using Feature-Sliced Design (FSD).

## Structure

```text
src/
├── app/       # Application initialization, providers, global styles
├── pages/     # Route-level pages
├── widgets/   # Composite UI blocks used by pages
├── features/  # User interactions and product capabilities
├── entities/  # Business entities and their UI/model
└── shared/    # Reusable UI, utilities, and assets
```

The initial screen is implemented in `pages/home` and mounted by `app/App.jsx`.
Feature, entity, and widget slices can be added as the application grows.

## Import rules

- Import from another slice through its public API (`index.jsx`), not its internal files.
- A layer may import only from layers below it: `app` → `pages` → `widgets` → `features` → `entities` → `shared`.
- Keep code that belongs to one slice inside that slice; use `shared` only for code with no product-specific ownership.

## Commands

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run lint` — run ESLint
