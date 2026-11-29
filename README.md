# 018 Café

A full-stack café site and management dashboard built with Next.js App Router, TypeScript, Tailwind CSS, Prisma and SQLite. Local operation needs no paid services or API keys.

## First-time setup

Install Node.js 22 LTS or later from [nodejs.org](https://nodejs.org/) and open a terminal in this folder.

```bash
npm ci
cp .env.example .env
npx prisma generate
npm run db:migrate
npm run db:seed
npm run admin:create -- you@example.com
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Enter a unique password of at least 12 characters when prompted. The password is entered with echo disabled and stored as a salted scrypt hash. You can create more than one admin account by using a different email. Sign-in uses a revocable, eight-hour session. There are no default admin credentials.

- Website at [localhost:3000](http://localhost:3000)
- Admin sign-in at [localhost:3000/admin/login](http://localhost:3000/admin/login)
- Dashboard at [localhost:3000/admin](http://localhost:3000/admin)

To reopen an existing installation, run `npm run dev` from this folder. Run `npm run db:migrate` again after pulling a release with new migrations. Find the actual port in the terminal if 3000 is already in use. Set `SITE_URL` to the URL you serve so canonical URLs and the sitemap are correct.

## Database and media

The default `DATABASE_URL=file:./cafe.db` resolves relative to `prisma/schema.prisma`, so the file is `prisma/cafe.db`. The SQL migrations live in `prisma/migrations`. The seed command installs the sample menu, an example offer and gallery images. Run it on a new database or when you want to add missing demo records.

The public site starts with a demo notice. Review sample menu items, the offer and gallery photos before removing that notice in **Admin → Website content**. The sample records do not claim a real café address or customer reviews. The testimonials section shows an empty state until legitimate testimonials are added to the database. For a fresh site without the sample records, apply migrations and use the settings editor to save the first website settings before visiting the public site.

Uploads persist in `data/uploads` by default. The app accepts JPEG, PNG and WebP up to 5 MB and 25 megapixels per image, removes metadata, resizes and re-encodes uploads as WebP. Admins can replace all bundled images used in public content. Back up the database and upload directory together with the app stopped or using a consistent SQLite backup procedure. Keep both locations writable by the application and private on disk. Requests to valid uploaded URLs are public.

## Dashboard

- **Overview** shows live counts for products, categories, active offers and enquiries.
- **Menu items** controls nutrition, pricing, availability, publication and featured items. Published menu items appear under enabled categories. Unavailable published items display an availability notice.
- **Categories** sets ordering and visibility. Move products out of a category before deleting it.
- **Offers** displays enabled offers between their start and expiry dates, inclusive, in India time.
- **Gallery** controls image order and captions.
- **Website content** controls branding, hero and About sections, contact details, links, footer and the demo notice.
- **Enquiries** stores form submissions in the dashboard. Admins can review, mark as read and delete them. Email delivery is not configured.

Phone and WhatsApp fields use international numbers with the country code. Contact links appear once their settings are entered. The public site does not offer online payments or delivery.

## Checks and production

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

For the simplest deployment, run one Node.js service behind an HTTPS reverse proxy, with a durable volume for SQLite and image uploads. Set `SITE_URL` to the public HTTPS URL, set `COOKIE_SECURE=true`, and point `DATABASE_URL` and `UPLOAD_DIR` at durable storage with absolute paths. Forward the public host and replace incoming forwarded headers at the trusted proxy. The app uses the rightmost forwarded client address for rate limiting. Apply database migrations before startup and keep regular backups. Create the first production admin interactively. For a fresh production database open **Website content** first and save the initial settings, then add the real categories, menu and gallery.

For a serverless or multi-instance deployment, migrate to managed PostgreSQL and object storage first. Change Prisma's datasource provider to PostgreSQL and generate a new PostgreSQL migration baseline for the target schema. Apply it to the new database. Copy records from a SQLite backup in foreign-key order and verify counts and relationships. Add a PostgreSQL implementation of the atomic rate-limit query in `lib/security.ts`, since the current query uses SQLite date storage semantics. Replace the filesystem implementation in `lib/images.ts` and the upload route with an object-store SDK. Copy existing upload objects using their filenames and keep the public URL path stable, or update every database reference. Test login, form submission, CRUD, uploads, rollback and backup restoration in staging before switching traffic.

The bundled images are illustrative photos from [Unsplash](https://unsplash.com/license). See [image sources](public/photos/SOURCES.md). The fonts are DM Sans and Playfair Display, distributed under the licenses in `public/fonts`.
