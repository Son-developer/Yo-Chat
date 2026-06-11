import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBNhHZwtfDu1WORMnvMb3D3yb050zQ4Mm8",
    authDomain: "chat-app-43a34.firebaseapp.com",
    projectId: "chat-app-43a34",
    storageBucket: "chat-app-43a34.firebasestorage.app",
    messagingSenderId: "844143146578",
    appId: "1:844143146578:web:55830049b43882c60e918b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);