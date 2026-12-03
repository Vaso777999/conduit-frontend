# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Conduit (Medium.com-style blogging app, the "RealWorld" example) in Angular 18 with standalone components (no NgModules). It is used as a practice app for test automation at Bondar Academy, so keep UI behavior, routes and markup stable unless asked to change them.

## Commands

Requires Node `^18.13.0 || ^20.9.0`.

- `npm install`
- `npm start`: dev server at http://localhost:4200/
- `npm run build`: output goes to `dist/`
- `npm test`: Karma + Jasmine (Chrome). Single spec: `npx ng test --include='**/foo.component.spec.ts'`. There are currently no `*.spec.ts` files.
- `npm run lint`: runs `ng lint --force`, so it never fails the build
- A Husky pre-commit hook runs `lint-staged`, which runs `prettier --write` on ts, html, css, json and md files.

## Architecture

- **Backend**: there is no local API. `src/app/core/interceptors/api.interceptor.ts` prefixes every request URL with `https://conduit-api.bondaracademy.com/api`. Services therefore call relative paths such as `/articles`. To change the backend, edit that one file.
- **HTTP pipeline** (registered in `app.config.ts`, in this order): `apiInterceptor`, then `tokenInterceptor`, then `errorInterceptor`.
  - `tokenInterceptor` adds `Authorization: Token <jwt>`, with the JWT read from `JwtService` (the `Token` scheme, not `Bearer`).
  - `errorInterceptor` unwraps errors to `err.error`, so subscribers receive the API's error body rather than an `HttpErrorResponse`.
- **Auth bootstrap**: an `APP_INITIALIZER` (`initAuth`) calls `UserService.getCurrentUser()` at startup if a token exists. Route guards are inline `canActivate` functions in `app.routes.ts` that use `UserService.isAuthenticated`. Login and register are blocked when the user is already authenticated.
- **Routing**: `app.routes.ts` lazy-loads each page with `loadComponent`, so page components are default exports. The profile area uses `loadChildren` with `features/profile/profile.routes`.
- **Layout**:
  - `core/`: auth (`UserService`, `JwtService`, login/register component, `if-authenticated` directive), interceptors, header and footer, shared models.
  - `features/{article,profile,settings}/`: each has its own `pages/`, `components/`, `services/` and `models/`.
  - `shared/`: reusable components, directives and pipes.
- **Rendering**: uses `@rx-angular/template` and `@rx-angular/cdk` alongside Angular, and `marked` for rendering article markdown.

## Conventions

- Prettier formatting uses double quotes, and `.editorconfig` applies.
- `src/_redirects` and `nginx.conf` provide SPA fallback routing for deployment (the `Dockerfile` builds an nginx image).
