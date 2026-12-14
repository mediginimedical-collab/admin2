import { getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAnbCvZ0q1qVVpIzPb_0ql87eTz8CmVMho',
  authDomain: 'mediginis-6a93c.firebaseapp.com',
  projectId: 'mediginis-6a93c',
  storageBucket: 'mediginis-6a93c.firebasestorage.app',
  messagingSenderId: '995354962325',
  appId: '1:995354962325:web:5bb50a46d16a3d2497ae9c',
};

export async function deleteMediaIfUnused(imageUrl) {
  if (!imageUrl) return { deleted: false, skipped: true };
  if (imageUrl.includes('/storage/buckets/')) {
    const { deleteAppwriteMediaIfUnused } = await import('./appwrite-media-client.js');
    return deleteAppwriteMediaIfUnused(imageUrl);
  }
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const user = getAuth(app).currentUser;
  if (!user) throw new Error('Sign in again before deleting this image.');
  const token = await user.getIdToken();
  const response = await fetch('/.netlify/functions/cloudinary-cleanup', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ action: 'deleteIfUnused', imageUrl }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Cloudinary could not delete this image.');
  return result;
}

// Keep the old export name for pages that have not yet been updated.
export const deleteCloudinaryImageIfUnused = deleteMediaIfUnused;
