import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyB8-M7x2-LR_4yiLx1318mOF5QxI4XjOKo",
    authDomain: "vertifarm-rvce.firebaseapp.com",
    databaseURL: "https://vertifarm-rvce-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "vertifarm-rvce",
    storageBucket: "vertifarm-rvce.firebasestorage.app",
    messagingSenderId: "109634601086",
    appId: "1:109634601086:web:1146a3ff3e5a4e2a3d582f",
    measurementId: "G-SGSRQQCVYE"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { app }; 