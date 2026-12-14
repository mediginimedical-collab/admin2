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

const CHUNK_SIZE = 4 * 1024 * 1024;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

async function currentAdminToken() {
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const user = getAuth(app).currentUser;
  if (!user) throw new Error('Sign in again before uploading media.');
  return user.getIdToken();
}

async function callMediaFunction(token, formData, range, fileId) {
  const response = await fetch('/.netlify/functions/appwrite-media', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-range': range,
      'x-appwrite-id': fileId,
    },
    body: formData,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Appwrite could not store this file.');
  return result;
}

export async function uploadAppwriteMedia(file) {
  if (!file) throw new Error('Choose a file to upload.');
  if (!/^image\//.test(file.type) && !/^video\//.test(file.type)) {
    throw new Error('Choose an image or video file.');
  }
  if (file.size > MAX_FILE_SIZE) throw new Error('Files must be 50 MB or smaller.');

  const token = await currentAdminToken();
  const fileId = crypto.randomUUID();
  let uploadedFile;

  for (let start = 0; start < file.size; start += CHUNK_SIZE) {
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const formData = new FormData();
    formData.append('file', file.slice(start, end, file.type), file.name);
    formData.append('fileId', fileId);
    formData.append('permissions[]', 'read("any")');
    uploadedFile = await callMediaFunction(
      token,
      formData,
      `bytes ${start}-${end - 1}/${file.size}`,
      fileId,
    );
  }

  return uploadedFile.url;
}

export async function deleteAppwriteMediaIfUnused(fileUrl) {
  if (!fileUrl || !fileUrl.includes('/storage/buckets/')) return { skipped: true };
  const token = await currentAdminToken();
  const response = await fetch('/.netlify/functions/appwrite-media', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ action: 'deleteIfUnused', fileUrl }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Appwrite could not remove this file.');
  return result;
}
