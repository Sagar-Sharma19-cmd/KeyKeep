# Frontend Architecture Overview

- **Framework**: Next.js 16 (App Router).
- **Styling**: Tailwind CSS with semantic design tokens (see [Design System](#design-system)).
- **State & Data Fetching**: TanStack Query for server state management, custom React hooks for local state.
- **Form Management**: React Hook Form with Zod schemas.
- **Directory Layout**: Feature-first (`features/<feature>/components`) with shared components in `components/ui/`.

## Design System

The brand idea, logo and color roles are described in [brand/README.md](brand/README.md).

The product name shown to users is **KeyKeep** (`config/site.ts`). Technical identifiers such as the `com.enviora` package, the `@enviora/*` workspaces and database names are unchanged.

### Tokens

Token values live in `app/globals.css`, once for light and once for `.dark`. `tailwind.config.ts` maps them to class names. Components use those names and never raw colors, so they need no `dark:` variants.

| Group | Names |
|---|---|
| Surfaces | `background`, `card`, `popover`, `muted`, `secondary`, `sidebar` |
| Text | `foreground`, `muted-foreground`, and `<surface>-foreground` |
| Actions | `brand` (the same violet in both themes), `primary`, `primary-hover`, `ring`, `input`, `border` |
| Status | `success`, `warning`, `info`, `destructive`, each with a `-subtle` background |
| Type scale | `text-display`, `headline`, `title`, `page`, `heading`, `lead`, `body`, `small`, `meta` |
| Radius | `rounded-sm` (badges), `rounded-md` (controls), `rounded-lg` (cards and overlays) |
| Shadow | `shadow-raised`, `shadow-overlay` |
| Motion | `duration-fast`, `duration-base`, `duration-slow` |

- Text needs a contrast of at least 4.5:1, and `input` and `ring` need 3:1. Check both themes after changing a color.
- A new font size or shadow must also be listed in `lib/utils/cn.ts`, or `tailwind-merge` can drop it.
- Use weights 400, 500 and 600. Use `font-mono` for slugs, IDs, keys and secret names.
- Spacing follows Tailwind's 4px scale, and breakpoints are Tailwind's defaults. The sidebar becomes a drawer below `lg` (1024px).
- Icons come from Lucide, at 16px (`h-4 w-4`) beside text. Decorative icons have `aria-hidden="true"`.

### Components

- `components/ui/`: product-neutral building blocks. Every interactive element uses the `focus-ring` class.
- `components/brand/`: the logo, diamonds, masked values and organization tiles. `app/icon.svg` repeats the logo paths.
- `features/marketing/`: the landing page.
- `features/preview/`: pictures of features that are not built yet. They use example data and must have a visible caption that says so.
- `components/theme/` and `lib/theme/`: the light, dark and system theme. A script in `<head>` applies the saved choice before the first paint.
- `lib/toast.ts`: `showToast` confirms a success. Errors are shown next to what failed.

### Features that are not built yet

Use `UpcomingFeature` for their pages and set `isAvailable: false` in `features/dashboard/navigation.ts`. The interface must not suggest that something works before it does.

### Application workspace

- **Shell** (`features/dashboard/components/app-shell.tsx`): the sidebar and the frame are one surface, and the page lies on it as a raised sheet. The sidebar is 16rem wide, or 4rem when collapsed. The choice is saved in `localStorage` as `sidebarCollapsed`. Below 1024px, a drawer replaces it.
- **Sidebar**: only the navigation scrolls, and only vertically. Don't add a horizontal scroll area there. Navigation groups are defined in `features/dashboard/navigation.ts`.
- **Organization names** can be 100 characters long. Cut them in headings, lists and menus with a `title`, and show them in full on the organization page. Give a single-column grid `grid-cols-1`, or a long name will push it wider than the page.
- **Shared pieces**: `Tooltip` for icon-only controls, `MENU_PANEL` and `MENU_ITEM` for dropdowns, `CardHeader` for card titles, and `EmptyState` with a `visual`.
- **`ProtectionSummary`** lists what the backend really does. Update it when encryption or audit logging ships.

### Projects

- `features/projects/` holds the project list (`/projects`), the project page (`/projects/{id}`) and their dialogs. The dashboard reuses its grid and create dialog.
- Query keys contain the organization ID, so projects of one organization never appear under another. Each change stores the returned project and invalidates the lists.
- `canEditProjects` and `canArchiveProjects` only decide which buttons to show. The API checks every request.

### Secrets

- `features/secrets/` holds the secrets of an environment (`/projects/{id}/environments/{id}`) and the page of one secret (`.../secrets/{id}`).
- **Values never go through TanStack Query**, because it caches results and arguments. Call `revealSecret`, `createSecret` and `createSecretVersion` directly, and keep a value only in the state of the component that shows it.
- Forms that take a value are mounted only while their dialog is open, so closing it forgets the value.
- `SecretValueField` is a masked text area. A password input would remove line breaks and damage keys and certificates.
