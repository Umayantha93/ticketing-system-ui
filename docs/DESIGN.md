# Design — BookKara UI

Preserve the existing Sri Lanka travel brand when editing UI. Prefer tokens over one-off hex values.

## Brand

- Name: **BookKara** / **Bookකරා**
- Site: https://bookkara.com
- Logo: `BrandLogo` + assets under `public/`

## Typography

Loaded in root layout (not Geist):

- **Manrope** — body / `--font-sans`
- **Space Grotesk** — headings (wired via theme font tokens)

## Color tokens (`app/globals.css`)

| Token | Role | Approx |
|-------|------|--------|
| `--background` | Page wash | `#f6f7fb` |
| `--foreground` | Text | `#102335` |
| `--primary` | Navy/teal bars & links | `#0c4a6e` |
| `--primary-light` | Accents | `#0369a1` |
| `--secondary` | Orange CTAs | `#ea580c` |
| `--accent` | Success / green | `#059669` |
| `--muted`, `--border`, `--card` | Surfaces | see globals |

Owner dashboards use primary navy chrome; admin uses slate sidebar (`#0f172a`).

## UI patterns

- Soft white surfaces, `rounded-xl` / `rounded-2xl`, light borders.
- Icons: `lucide-react`.
- Feedback: `sonner` toasts; `Loader2` for loading.
- Prefer composing existing `components/ui/*` before inventing new primitives.
- Landing/marketing: keep brand strong in the first viewport; avoid stacking unrelated promo chrome.

## Do not

- Replace the teal/orange BookKara palette with generic purple-gradient or cream-serif “AI default” looks.
- Introduce a second design system or card-heavy dashboard aesthetic on the public booking pages.
