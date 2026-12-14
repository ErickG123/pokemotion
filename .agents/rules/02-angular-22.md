# Rule: Angular 22 Standards

- Target Angular 22+ with `provideZonelessChangeDetection()` (no `zone.js`).
- All components, directives, and pipes must be `standalone: true` (default in Angular 22).
- **Mandatory file separation**: every component must use external `templateUrl` (`.html`) and `styleUrl` (`.scss`). Inline `template` and `styles` in `.ts` files are strictly forbidden, including in test helper components.
- Domain interfaces, DTOs, and types must live in `*.model.ts` files, never inside `.component.ts` or `.service.ts`.
- Use `*.utils.ts`, `*.mapper.ts`, `*.adapter.ts`, `*.constants.ts` where cohesive; avoid generic dumping-ground `shared` utilities.
- Use Angular Signals (`signal`, `computed`, `effect`) for low-frequency UI state only. Never push 60fps frame loops, raw landmarks, or physics ticks through Signals.
- Use CSS custom properties (design tokens) in SCSS. **Never use emojis in UI templates or strings**; use licensed open-source SVG icons.
- Use Transloco with `pt-BR` as default language and `en` as secondary language.
