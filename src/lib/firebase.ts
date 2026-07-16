import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { validateEnvironment, logEnvironmentStatus } from "./validateEnv";

// Validate environment variables before initializing Firebase
const firebaseConfig = validateEnvironment();

const app = initializeApp({
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId,
});

export const auth = getAuth(app);
export const db = getDatabase(app, firebaseConfig.databaseUrl);

// Log environment status in development
logEnvironmentStatus();
