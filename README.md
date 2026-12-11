# Maison Roselle Beauty Studio

A self-contained salon showcase for GitHub Pages. All customers, specialists, pictures, prices and appointments in the examples are fictional. The studio photograph, six service images and five staff portraits are bundled locally.

## Publish

Extract the ZIP contents into the repository root. Keep index.html, .nojekyll, booking/, account/, staff/ and assets/ together. In GitHub Settings → Pages select Deploy from a branch, choose the branch and /(root). The site works under a repository subpath with no build step. For local testing use python -m http.server 8000 and open http://localhost:8000.

## Pitch walkthrough

1. Start at the home page or booking/. Pick a service, follow its treatment path and choose an extra. Select a named specialist or Any, a date and an available time.
2. Continue as a guest with fictional contact details, or choose Customer at sign-in to register. Review and request the appointment.
3. Open Sign in → Staff, enter any nonempty demo password and open the appointment desk. The pending list includes your new request. Select it to see the contact details, service, extra, specialist, date, time range, duration and total.
4. Mark it completed. The record moves to Completed and can be reopened. Search by name, service or reference and filter by date. Customer accounts see the status of their own visits.
5. Use the same browser and site address throughout. Opening the staff portal for the first time adds four sample appointments. Existing visits from the previous version are retained; older records may lack guest contact details.

## Demo data

All records stay in browser local storage. Staff sign-in is intentionally open to any demo password. Use fictional customer details. Account and staff sessions use tab session storage. Clear site data to reset. No server, database, email delivery, or cross-device synchronisation is required or configured.
