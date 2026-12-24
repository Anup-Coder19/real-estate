# GharKhoj - Frontend

React single-page app for the Real Estate System (rooms, flats, houses and plots in Nepal).
Talks to the REST API in `../backend`.

**Stack:** React 19, Vite, React Router, Axios, Tailwind CSS v4, react-hot-toast, lucide-react.

## Quick start

```bash
npm install
cp .env.example .env     # VITE_API_URL must point at the backend, e.g. http://localhost:5000/api/v1
npm run dev              # http://localhost:5173
npm run build            # production build into dist/
```

Backend must be running, with `CLIENT_URL=http://localhost:5173` in its `.env` (otherwise the browser blocks requests - CORS).

## Folder structure

```
src/
  main.jsx, App.jsx, index.css     entry, providers, design tokens (colours/fonts live in index.css)
  api/                             one file per backend resource - the ONLY place that knows URLs
    axios.js                       base URL, token header, error normalising
  context/                         AuthContext (user + token), FavoritesContext (saved ids for the hearts)
  hooks/                           useAuth, useFavorites, useFetch (data loading), useDebounce
  routes/                          AppRoutes (all URLs), ProtectedRoute (login / role guard)
  layouts/                         MainLayout (public site), DashboardLayout (role-aware sidebar)
  components/
    common/                        Button, Field (Input/Select/Textarea/Checkbox), Navbar, Footer, Pagination, ...
    listing/                       ListingCard, ListingGrid, SearchFilters, ImageGallery, ContactPanel, FavoriteButton
    wizard/                        the 4-step "Post a property" form (listingForm.js holds the logic)
  pages/
    Home, Listings (search), ListingDetail, Login, Register, NotFound
    dashboard/                     Overview, MyListings, PostListing, Favorites, Messages, Visits,
                                   ContactRequests, Notifications, Profile
    admin/                         AdminListings (verify queue), AdminUsers, AdminReports
  utils/
    constants.js                   categories, area units, TYPE_FIELDS (per-type form fields), labels
    format.js                      Nepali price/area formatting, dates
```

## How it maps to the backend

| Screen | Route | Backend |
| --- | --- | --- |
| Home / Search | `/`, `/listings?category=flat&maxPrice=...` | `GET /search` (filters live in the URL, so results are shareable) |
| Property page | `/listings/:id` | `GET /listings/:id`, messages, visits, contact requests, reports |
| Post / edit property | `/dashboard/listings/new`, `/:id/edit` | `POST/PUT /listings`, `/images`, `/submit` |
| My listings | `/dashboard/listings` | `GET /listings/mine`, availability, delete |
| Verify listings | `/dashboard/admin/listings` | `GET /admin/listings`, approve / reject |
| Overview | `/dashboard` | `GET /dashboard` (different numbers for seeker / landlord / agent / admin) |

Route guards: everything under `/dashboard` needs a login; "My listings" and "Post" need landlord/agent/admin;
`/dashboard/admin/*` needs admin. The backend enforces the same rules - the frontend only hides what you can't use.

## Design decisions worth knowing (your supervisor may ask)

- **Prices are shown the Nepali way:** `Rs 45,00,000` and `Rs 45 Lakh` / `Rs 1.2 Crore`, using `Intl.NumberFormat('en-IN')`.
  The price fields show the lakh/crore value live while typing. Land is shown in Dhur / Kattha / Bigha / Aana / Ropani;
  the backend converts to sq ft so filters still work.
- **The post-listing form is generated from `TYPE_FIELDS` in `utils/constants.js`**, mirroring the backend's four
  listing models. The detail page reads the same list. To add a field or a property type, edit that file
  (and the backend model + validator).
- **Listings are saved as drafts after step 3**, photos are uploaded in step 4, then the owner submits for review.
  Editing a live listing sends it back to review (the backend does this; the form warns about it).
- **Token in `localStorage`** and sent as `Authorization: Bearer`. Simple and fine for a college project;
  httpOnly cookies would be the production-grade upgrade.
- **Design tokens** (teal + marigold, Bricolage Grotesque + Source Sans 3) are in `src/index.css` - change them there.
  The product name is `APP_NAME` in `utils/constants.js`.

## Known limits (good "future work" for the report)

- Saved hearts load the first 50 favorites only.
- Messages refresh by polling every 15 s. Real-time chat would need Socket.io on both sides.
- Location is typed or taken from the browser's GPS; there is no map picker. The detail page links to Google Maps.
- Photo upload needs Cloudinary keys in the backend `.env`.
- No automated frontend tests yet. (Verified so far: production build, server-side render of every route and page,
  and a check that the wizard's payload for each property type passes the backend validators. Not yet run in a
  real browser against a live backend.)
