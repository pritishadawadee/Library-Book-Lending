# Riverside Library – Book Lending SPA

A responsive single-page application for browsing a library catalogue and managing book loans.
Built with **React 18, TypeScript, Vite, React Router, Zustand** and tested with **Vitest + React Testing Library**.

- **Student:** Pritisha Dawadee (w2148849)
- **Module:** 5COSC026W Advanced Client-Side Development 2026/27
- **Domain:** Library Book Lending
- **Live site:** `https://pritishadawadee.github.io/Library-Book-Lending/`
- **Repository:** `https://github.com/pritishadawadee/Library-Book-Lending`

## Setup

Requires Node.js 20 or newer.

```bash
npm install        # install dependencies
npm run dev        # start the dev server (http://localhost:5173/Library-Book-Lending/)
npm test           # run all tests once (Vitest)
npm run build      # type-check and create the production build in dist/
npm run preview    # serve the production build locally
```

**Demo login (simulated, not a real account):** `reader@library.test` / `Library123!`

## Features

| # | Feature | Where |
|---|---------|-------|
| 1 | React + TypeScript with typed props and state | whole project, `strict` mode on |
| 2 | Routing (7 routes, dynamic, protected, shared layout, not-found) | `src/App.tsx` |
| 3 | JSON data read with `fetch()` | `src/services/bookService.ts` |
| 4 | Loading, error (with retry) and empty states | `LoadingSpinner`, `ErrorMessage`, `EmptyState` |
| 5 | CRUD: add, view, edit (pre-filled), delete (with confirmation), plus borrow/return | `src/pages/`, `src/store/bookStore.ts` |
| 6 | Controlled forms, 7 book rules + 2 login rules, inline errors, disabled submit | `src/utils/validation.ts`, `src/hooks/useForm.ts` |
| 7 | Simulated login, token, protected routes, logout, token expiry (30 min) | `authService`, `authStore`, `ProtectedRoute` |
| 8 | State: `useState` for local UI, Zustand for global state | see below |
| 9 | Responsive at 375 px and 1280 px (media queries, mobile-first) | `src/index.css` |
| 10 | Accessibility: semantic HTML, labels, ARIA, skip link, focus management, visible focus | all components |
| 11 | 12 reusable components (including `BookCover` and `Pagination`) | `src/components/` |
| 12 | 49 tests across 12 files | `*.test.ts(x)` |
| 13 | Extras: Open Library-inspired lavender & floral design, ISBN & custom book cover images, header/hero search, browse by subject, pagination (6 per page), toast notifications, lazy-loaded routes, token expiry, custom hooks | |

### Routes

| Path | Access | Page |
|------|--------|------|
| `/` | public | Home |
| `/books` | public | Catalogue (search, filter, sort) |
| `/books/:bookId` | public | Book details (dynamic) |
| `/login` | public | Login |
| `/books/new` | **protected** | Add a book |
| `/books/:bookId/edit` | **protected** | Edit a book |
| `*` | public | Not found |

## Project structure

```
src/
├── components/   reusable UI (Button, FormField, BookCard, BookForm, ConfirmDialog, ...)
├── pages/        one component per route
├── services/     bookService (fetch + simulated CRUD), authService, error helpers
├── store/        Zustand stores: authStore, bookStore, toastStore
├── hooks/        useForm, useBooks, useBookFilters, useDocumentTitle
├── routes/       ProtectedRoute
├── types/        Book, auth and shared types
├── utils/        validation, filtering, genre colours
└── test/         test setup and shared fixtures
public/data/books.json   sample data (12 records)
```

## JSON data structure

`public/data/books.json` is an array of book objects:

```json
{
  "id": 1,
  "title": "Pride and Prejudice",
  "author": "Jane Austen",
  "isbn": "9780141439518",
  "genre": "Fiction",
  "publishedYear": 1813,
  "description": "A short summary of the book.",
  "status": "available",
  "dueDate": null
}
```

`genre` is one of the seven values in `src/types/book.ts`. `status` is `"available"` or `"borrowed"`;
`dueDate` is an ISO date (`YYYY-MM-DD`) for borrowed books and `null` otherwise.

## State management decisions

| State | Where | Why |
|-------|-------|-----|
| Form values, touched fields | `useState` inside `useForm` | only one form needs them |
| Search/filter/sort choices | `useState` in `useBookFilters` | only the catalogue page uses them |
| Mobile menu open, delete-dialog target, "is saving" flags | `useState` in the component | purely local UI concerns |
| Books list + load status + error | Zustand `bookStore` | **server state**: shared by Home, Catalogue, Details and Edit, fetched once and cached, so every create/update/delete shows instantly everywhere |
| Auth session | Zustand `authStore` | needed by navbar, route guard and many pages |
| Toast messages | Zustand `toastStore` | must survive navigation (e.g. "Book added" after redirect) |

The service layer (`bookService.ts`) acts as the fake API. It fetches the JSON once, keeps an in-memory copy,
validates operations (duplicate ISBN, missing book, already borrowed) and returns Promises after a short delay.
The store calls the service and exposes results to pages as `{ ok } | { ok: false, message }`, so each page decides
how to show success or errors.

## Authentication and security limitations

Authentication is **simulated** and is not secure:

- The demo email and password are in client-side code, so anyone can read them. A real app checks credentials on a server.
- The "token" is a random string created in the browser. It is not signed, so it proves nothing.
- Route protection only hides pages in the browser. A real API must also check the token on every request.

**Token storage choice: `sessionStorage`** (via Zustand `persist`).

- Benefit: the session survives a refresh but ends when the tab closes, and it is not shared between tabs or sent
  automatically with requests (unlike cookies, so there is no CSRF risk from it).
- Risk: any JavaScript on the page can read `sessionStorage`, so a cross-site scripting (XSS) flaw would let an attacker
  steal the token. React escapes rendered text by default and this app never uses `dangerouslySetInnerHTML`, which reduces
  but does not remove the risk.
- Better alternatives in production: an `HttpOnly`, `Secure`, `SameSite` cookie set by the server (not readable by
  JavaScript), short-lived access tokens, and a strict Content-Security-Policy.
- Tokens expire after 30 minutes; an expired session is cleared when a protected route is visited.

## Testing

Tests use **Vitest** with React Testing Library and jest-dom (jsdom environment). Configuration is in the `test` block of
`vite.config.ts`; setup is in `src/test/setup.ts` (jest-dom matchers and a small `<dialog>` polyfill for jsdom).

Run `npm test`. Covered: validation rules, filtering/sorting, the service layer (success, HTTP error, network error,
duplicate ISBN, delete, borrow), the store (load, add, delete, failure), `BookCard`, `BookForm` (disabled submit,
field errors, submission), `ProtectedRoute` (redirect, access, expired token), the catalogue page (loading, error + retry,
empty search, delete with confirmation) and login (validation, wrong password, success).

## Deployment (GitHub Pages)

- `vite.config.ts` sets `base: '/Library-Book-Lending/'`. **If your repository has a different name, change `REPOSITORY_NAME`.**
- The app uses `HashRouter`, so deep links such as `/#/books/3` work on GitHub Pages without server rewrites.
- `.github/workflows/deploy.yml` runs the tests, builds, and publishes `dist/` on every push to `main`.
- In the repository go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Screenshots

_Add your own screenshots here (Home, Catalogue, Details, Add/Edit form with errors, Login, Not found, mobile 375 px, laptop 1280 px)._

## Reflection

_Write your own 250–400 words here covering: what you built and why; technical challenges and how you solved them; what you learned; what you would improve; which AI tools you used and how; and your token-storage choice and its security implications._

## AI tools declaration

_Edit this so it is accurate for what you actually did:_

- **Tool:** Claude (Anthropic).
- **Purpose:** generated the initial project scaffold and code (components, services, stores, tests, CSS) from the coursework brief.
- **Approximate influence:** about __% of the submitted code. I reviewed, ran and tested it, and I can explain it.
- **My own changes:** _list what you changed, wrote or fixed yourself._
