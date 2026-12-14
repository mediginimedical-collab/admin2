# Appwrite media storage

New image and video uploads from the admin pages use the Appwrite Storage bucket in the Mediginis project. Firebase Authentication and Firestore continue to handle admin sign-in and application records. Files already stored in Cloudinary and their Firestore URLs are left as they are.

## Required setup

1. Revoke the Appwrite API key that was shared in the setup screenshot/chat, then create a replacement. Give it only the Storage file permissions needed to create and delete files (`files.write`) and read bucket/file metadata if your Appwrite configuration requires it. Never put this key in browser code or commit it.
2. In Netlify, set `APPWRITE_API_KEY` as a server environment variable for the deployed site. Redeploy the site after setting it. Do not put the key in the Vite `VITE_` namespace or in `.env` values embedded in the browser build.
3. Confirm the Appwrite bucket allows files up to 50 MB, has file security enabled, and allows the image/video extensions you intend to upload. The server assigns each uploaded file public read permission so the existing admin pages can display it without Appwrite sign-in.
4. Deploy from the repository root so Netlify publishes `netlify/functions/appwrite-media.mjs` along with the static site.

Uploads are sent in 4 MB chunks through the Netlify function, then forwarded to Appwrite. The function accepts only a verified Firebase admin session and image/video MIME types. The current admin pages expose image uploads; they do not currently have a video upload form. Deleting a record or replacing its image asks the function to scan the configured Firestore collections; a file is removed only when no scanned record still points to it. Existing Cloudinary URLs continue through the Cloudinary cleanup function.

This change switches new uploads only. It does not copy existing Cloudinary assets or rewrite existing Firebase records.
