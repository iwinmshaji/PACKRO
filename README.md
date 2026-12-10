# PACKO

**Everything in its place.**

A personal packing and outfit organizer. Create packages (bags), fill them with clothes, skincare and essentials, and plan which outfit to wear on which date.

Built with Next.js (App Router, JavaScript), React, Tailwind CSS, Lucide icons, MongoDB/Mongoose and Cloudinary.

## Features

- **Username entry**: no email or password. Existing usernames load their data and new ones get a fresh space. Sessions use secure HTTP-only cookies; only a SHA-256 hash of the token is stored, and sessions expire after 30 days.
- **Packages**: create, edit, delete and search packages, with cover image, number (Package 01, 02…), description, item counts and planned-outfit counts.
- **Workspaces**: every package gets Outfits, Skincare and Other, and you can add your own categories (rename or delete them too).
- **Items**: name, photo, description, quantity (with +/− controls), notes and date. Add, edit, delete and search.
- **Wardrobe**: Tops / Bottoms / Others in three columns that scroll independently. On phones the columns swipe sideways.
- **Outfit planner**: pick a date, then choose tops, bottoms and other items from the wardrobe and save. Outfits store **references** to items, so nothing is duplicated. You can edit, delete, and plan more than one outfit per day, and planned outfits are listed in date order. Deleting a wardrobe item removes it from planned outfits.
- **Video background**: compressed to about 1 MB (desktop) and 0.4 MB (mobile), with a poster frame for an instant first paint. It stays centred on phones.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

### Environment variables

| Name | What |
|------|------|
| `DB_CONNECTION_URL` | MongoDB connection string (MongoDB Atlas) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

If the Cloudinary keys are missing, images are resized in the browser and stored in MongoDB instead. That's fine for local testing, but set the keys for production.

## Deploy on Netlify

1. Push this repo to GitHub.
2. In Netlify, choose **Add new site → Import from Git** and pick the repo. Netlify detects Next.js automatically (`netlify.toml` is included).
3. Under **Site configuration → Environment variables**, add the four variables above.
4. In MongoDB Atlas, go to **Network Access** and allow `0.0.0.0/0`, because Netlify functions don't have fixed IPs.
5. Deploy.

## Project structure

```
app/
  page.js                     entry (username) page
  (app)/layout.js             logged-in shell, redirects to / without a session
  (app)/packages/...          dashboard, package overview, category workspaces
  api/                        route handlers: session, packages, categories, items, outfits, upload
components/                   UI (Dashboard, PackageOverview, CategoryWorkspace, OutfitPlanner, …)
lib/                          mongodb connection, auth/session, API helpers, browser helpers
models/                       Mongoose models: User, Session, Package, Category, Item, Outfit
public/                       background video + poster
scripts/api-test.mjs          end-to-end API test
```

## Testing

With the app running against an **empty local database**:

```bash
npm run test:api
```

This logs in two users and checks data isolation, CRUD, validation, outfit item references, cascade deletes and logout.
