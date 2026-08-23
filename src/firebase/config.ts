import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyB4jthpUyjDFMsoLGScAXwlM_JS23l7p5Y',
  authDomain: 'ecoloopai-d7348.firebaseapp.com',
  projectId: 'ecoloopai-d7348',
  storageBucket: 'ecoloopai-d7348.firebasestorage.app',
  messagingSenderId: '816590982362',
  appId: '1:816590982362:web:34899432cce890aafb69e3',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
