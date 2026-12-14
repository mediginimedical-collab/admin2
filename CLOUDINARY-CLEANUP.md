# Cloudinary cleanup engine

The delete buttons for image-backed records call the Netlify function after deleting the Firebase record. The function removes the Cloudinary image immediately only when no remaining Firebase record references it.

The admin page at `/cloudinary-cleanup.html` compares Cloudinary image assets with image URLs found in Firebase. Use it to review and clean up images left behind by older deletions. It starts with a dry run and requires an explicit confirmation for each batch of up to 20 deletions. It excludes assets uploaded in the last 24 hours. The server rechecks references immediately before every deletion batch.

## Netlify configuration

In the Netlify site that hosts this admin app, open **Site configuration → Environment variables** and add:

- `CLOUDINARY_API_KEY`: the active Cloudinary API key
- `CLOUDINARY_API_SECRET`: the active Cloudinary API secret

Use a newly rotated key because the previous secret was exposed in a screenshot. Never add either value to this repository or to client-side HTML.

The repository's `netlify.toml` configures `netlify/functions` as the functions directory. Import the **project repository root** into Netlify so its build command can create `dist` and deploy the function. A drag-and-drop deploy of `dist` alone does not include the server function. Once the deploy is published, sign in to the admin app and choose **Clean unused images** from the dashboard.

## Safety behavior

- Only the configured Mediginis admin Firebase account can call the endpoint.
- A Firebase collection read failure aborts the scan; it never treats unreadable data as an empty collection.
- Only Cloudinary image assets from the configured cloud are considered.
- The first action is a dry run. Deletion requires reviewing and confirming a displayed batch.
- Every delete request triggers a fresh Firebase and Cloudinary scan and deletes only assets still classified as orphans.
