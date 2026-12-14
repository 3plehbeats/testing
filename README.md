# SIT Consulting | Next.js + Bootstrap 5

Use Node.js 24 LTS with npm. This project uses the built-in node:sqlite module. No Apache, XAMPP or database server is required.

## Windows / VS Code
Extract the ZIP, open the folder containing package.json, and open Terminal > New Terminal. Run each command separately.

    npm ci
    npm run setup
    npm run dev

If Windows blocks npm.ps1 use npm.cmd instead of npm. Use the password agreed in chat. Setup refuses to overwrite an existing .env.local. Visit http://localhost:3000 and http://localhost:3000/admin. Sign in with the generated password. To reset it, set ADMIN_PASSWORD to a new random value in .env.local and restart. Never share that file.

## SIT content import

Setup installs the preset password hash and runs the online text importer. Only import and publish content you have permission to use. For offline setup run node setup.mjs directly. Run npm run import-content to retry later. The import writes to the same SQLite file as the app and leaves existing admin edits and enquiries intact. On an older installation keep your .env.local and database, back them up and use npm run import-content instead of setup. Existing manual edits take priority at the section level.

The importer reads the public homepage and individual detail pages. Related pages share content, such as pricing and About Us. Review import-report.json for fallback URLs, skipped sections and review warnings. If a request fails, offline starter copy can appear. Pages without a direct import use shared entries and template labels. The importer reads selected text fields. It does not copy theme code, images, embeds, scripts, menus or forms. Check source placeholders, repeated FAQ answers, prices and endorsements before launch. The local design and enquiry handling remain in place.

## Editing
Site controls branding, headline and contact information. Section tabs control headings and entries. Reorder with arrows, add or remove entries, or hide the entire section. Save & publish immediately updates the public page on refresh. The last save wins. Inbox stores enquiries locally and lets you resolve, reopen, delete or reply via your email client. No email is sent automatically.

Verify imported contact details and review case studies before publishing. Use only approved endorsements. The abstract hero is drawn in app/art.js. Edit app/style.css for colours and typography. app/content.js supplies defaults for unsaved sections.

## Hosting
Use a Node 24 server with HTTPS and persistent writable storage. Set ADMIN_PASSWORD and SESSION_SECRET (two different long random secrets) in the hosting environment if not using .env.local. Set DB_PATH to an absolute writable path outside public, e.g. /srv/data/sit.sqlite. Default is sit.sqlite in the project directory. Back up the database with SQLite backup tooling. Run npm ci, npm run build and npm start. Use one persistent instance. Ephemeral serverless storage will lose changes. Configure rate limits for form submissions and admin sign-in at your reverse proxy before launch. Review privacy and message retention practices. Production cookies require HTTPS outside localhost.

## Multipage edition

Use a fresh directory for this release. The old app/page.js conflicts with the new optional catch-all route. A pre-existing database can override the new service and article defaults. Back up older databases and start with a fresh DB_PATH.

The live homepage header and Services submenu were verified. The project includes 34 public pages and a /blog/ redirect to /blog-grid/. The footer is simplified. Review original starter content before publishing. Shop is a coming-soon page and Bootcamp uses the enquiry form.

The Next.js route in app/[[...path]]/page.js renders each URL separately. app/routes.js defines navigation and section assignments. Edit shared sections once to update all their appearances. Site controls Home and Contact Us. Service One, Case Study 1 and Insights let you edit page URLs and full detail text. A blank slug leaves a card without a detail link. Changing a slug changes the public URL. Hiding a collection removes its detail pages. There is one administrator.

## Public paths
- /
- /about-us/
- /adopting-cloud-strategies-for-scalable-growth/
- /blog-grid/
- /blog/
- /bootcamp/
- /case-study/
- /cloud-vs-on-premise-which-is-right-for-your-business/
- /contact-us/
- /empowering-digital-transformation-with-cloud-solutions/
- /faq/
- /harnessing-cloud-solutions-to-drive-innovation/
- /industrie/
- /optimizing-business-operations-with-cloud-computing/
- /our-team/
- /portfolio/branding-product-design-2/
- /portfolio/cloud-os-upgrade-seamlessly/
- /portfolio/creative-team-in-strategy-session/
- /portfolio/mobile-application/
- /portfolio/real-time-threat-detection/
- /portfolio/smart-campaign-performance-analytics/
- /pricing-plan/
- /service-one/
- /service/artificial-intelligence/
- /service/chatbot-automation/
- /service/cloud-solutions/
- /service/cybersecurity/
- /service/cybersercurity-keeps/
- /service/data-analytics/
- /service/it-consulting/
- /service/mobile-app-development/
- /service/software-development/
- /service/ui-ux-design/
- /shop/
- /the-ultimate-guide-to-cybersecurity-for-small-businesses/

## Photos
The 16 Unsplash stock placeholders in public/images are bundled with the application. See PHOTO-SOURCES.txt for the addresses. In Admin > Images choose a page and upload a JPG, PNG or WebP up to 5 MB and 30 megapixels. Restore original reverts to the bundled photo. Uploads are stored in SQLite and keyed by page slug. Changing a slug changes its photo association. Back up the database to retain uploads.

For an upgrade, extract into a new folder and copy your existing .env.local and sit.sqlite there (or keep your existing DB_PATH). Run npm ci and npm run dev. Skip setup if already configured.

## Branding
The header uses the full-colour logo on white. The footer and dashboard use the white version on charcoal. A custom upload replaces both variants on a dark backing. The primary colours are #E21E26 and #3E3E3D. Use Admin > Images to replace or restore the shared logo and the separate favicon. A transparent light logo works best on charcoal. Browser tabs may need a reload to display a changed favicon.
