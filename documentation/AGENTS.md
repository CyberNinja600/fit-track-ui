# FitTrack UI: guide for AI agents

React 19, TypeScript, Vite, Tailwind, TanStack Query, Zustand. The API is in `../fitTrack-api`;
its `documentation/` folder defines endpoints and permissions. The product spec is `../Goal.md`.

## Commands

```bash
npm run dev    # API URL comes from VITE_API_BASE_URL in .env
npm run build  # type-check and build; must pass
npx eslint src
```

`npm run lint` fails to parse because `react-fitness/` has a second TypeScript config. `react-fitness/`
and `stitch_fittrack_program_planner/` are not part of the app. `src` still has older lint errors
(mostly `any`); do not add more. There are no automated UI tests.

## Layout

| Path | Contents |
|---|---|
| `src/App.tsx` | Route table: path, page, required permission |
| `src/lib/permissions.ts` | All permission flags |
| `src/lib/useApi.ts` | `useList`, `useAction`, `errorMessage` |
| `src/theme.css` | Colour tokens (light in `:root`, dark in `.dark` / `[data-theme="dark"]`) |
| `tailwind.config.js` | Maps tokens to `bg-surface`, `border-default`, `text-muted`, `text-success`, … |
| `src/components/Layout.tsx` | App shell: collapsible sidebar, header, ⌘K palette |
| `src/components/ui.tsx` | PageHeader, Panel, Field, Select, Btn, Badge, Notice, Table, RoleChecklist |
| `src/lib/styles.ts` | `buttonClass` for links styled as buttons |
| `src/components/Icon.tsx` | The only icon component (lucide, 16px outline) |
| `src/components/ProviderScope.tsx` | Provider picker for Super Admin (Gym Settings only) |
| `src/components/SidebarNav.tsx` | Collapsible sidebar sections (current page highlighted by `NavPill.tsx`) |
| `src/components/navigation.ts` | Menu sections for the sidebar and command palette |
| `src/constants/index.ts` | Routes, endpoints, staff role names |
| `src/store/authStore.ts` | Session, persisted in localStorage |
| `src/api/client.ts` | Axios instance and token refresh |

## Adding a page

`/` is the public landing page (`pages/Landing.tsx`). Signed-in pages all live under `/home`.

1. Add the route in `constants` and the endpoint in `API_ENDPOINTS`.
2. Add a flag in `permissions.ts` that matches the API rule.
3. Add the page to the table in `App.tsx` and to `navigation.ts`.
4. Fetch with `useList`, write with `useAction` (it refetches all lists), show results with `Notice`.
5. Build from `ui.tsx`.

## Rules

- Never hardcode colours or use Tailwind palette names (`slate-500`). Use the token classes. Add a token
  to `theme.css` (light and dark) if one is missing. Flat surfaces, 1px borders, no shadows.
- Check permissions with `usePermissions()`, not role strings in components. The UI only hides things;
  the API is what enforces.
- FitTrack users get no Members or Role Templates pages. A Super Admin gets the Staff page and picks a
  gym on it (never FTRACK-FTK); this is how a new gym gets its first staff account.
- Sidebar headings: FitTrack users see "FitTrack Admin" and "Provider Admin"; gym staff see only
  "Provider Admin".
- Never show stored values such as `user_type` to users; use `USER_TYPE_LABELS`.
- `STAFF_ROLES` and `FITTRACK_ROLES` must match `app/Models/Role.php` in the API.
- To change who is signed in, use `setTokens` and `setUser`, then clear the query cache
  (see `MasterLoginForm`). Writing localStorage alone leaves the old user on screen.
- `user.id` is a string; request bodies that take ids expect numbers.

## Placeholders

Calendar, Clients and Analytics are empty pages. `/programs/:id/edit` renders a
program builder with mock data that does not save. Search opens the command palette; it searches
pages and actions, not records. Dark tokens exist but nothing toggles them yet.
