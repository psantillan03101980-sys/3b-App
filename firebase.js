// firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBxKvjb-moYE1ydZ2hqpIeompb1XwaUw8c",
  authDomain: "inventario3b-ff1de.firebaseapp.com",
  databaseURL: "https://inventario3b-ff1de-default-rtdb.firebaseio.com",
  projectId: "inventario3b-ff1de",
  storageBucket: "inventario3b-ff1de.firebasestorage.app",
  messagingSenderId: "897337690051",
  appId: "1:897337690051:android:e88a576947b257d09fddf76"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);