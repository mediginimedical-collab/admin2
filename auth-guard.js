import { getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

const config = {
  apiKey: 'AIzaSyAnbCvZ0q1qVVpIzPb_0ql87eTz8CmVMho',
  authDomain: 'mediginis-6a93c.firebaseapp.com',
  projectId: 'mediginis-6a93c',
  storageBucket: 'mediginis-6a93c.firebasestorage.app',
  messagingSenderId: '995354962325',
  appId: '1:995354962325:web:5bb50a46d16a3d2497ae9c',
};

const app = getApps()[0] || initializeApp(config);
const auth = getAuth(app);
const loginUrl = new URL('admin-login.html', window.location.href);
const allowedAdminEmail = 'mediginimedical@gmail.com';
const tabLoginKey = 'mediginis-admin-tab-login';
let checked = false;

function requireLogin() {
  window.location.replace(loginUrl.href);
}

window.mediginisLogout = async () => {
  sessionStorage.removeItem(tabLoginKey);
  await signOut(auth);
  requireLogin();
};

onAuthStateChanged(auth, async (user) => {
  if (checked) return;
  checked = true;
  if (sessionStorage.getItem(tabLoginKey) !== '1'
    || !user?.email
    || user.email.toLowerCase() !== allowedAdminEmail) {
    sessionStorage.removeItem(tabLoginKey);
    if (user) await signOut(auth).catch(() => {});
    return requireLogin();
  }
  document.documentElement.dataset.authReady = 'true';
});
