/**
 * Environment Variable Validation
 * Ensures all required Firebase configuration is present at runtime
 */

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseUrl: string;
}

/**
 * Validates that all required environment variables are present
 * @throws {Error} If any required variables are missing
 * @returns {FirebaseConfig} The validated configuration object
 */
export function validateEnvironment(): FirebaseConfig {
  const requiredVars = {
    VITE_FIREBASE_API_KEY: "Firebase API Key",
    VITE_FIREBASE_AUTH_DOMAIN: "Firebase Auth Domain",
    VITE_FIREBASE_PROJECT_ID: "Firebase Project ID",
    VITE_FIREBASE_STORAGE_BUCKET: "Firebase Storage Bucket",
    VITE_FIREBASE_MESSAGING_SENDER_ID: "Firebase Messaging Sender ID",
    VITE_FIREBASE_APP_ID: "Firebase App ID",
    VITE_FIREBASE_DATABASE_URL: "Firebase Database URL",
  };

  const missingVars: string[] = [];

  // Check each required variable
  for (const [envVar, displayName] of Object.entries(requiredVars)) {
    if (!import.meta.env[envVar]) {
      missingVars.push(`${displayName} (${envVar})`);
    }
  }

  // If any variables are missing, throw an error
  if (missingVars.length > 0) {
    const errorMessage = `
      ❌ Missing required environment variables:
      ${missingVars.map((v) => `  - ${v}`).join("\n")}
      
      Please create a .env file with all required Firebase configuration.
      See .env.example for the template.
    `;
    console.error(errorMessage);
    throw new Error(
      "Environment configuration is incomplete. Check console for details.",
    );
  }

  // Return validated config object
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    databaseUrl: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  };
}

/**
 * Logs environment configuration status (development only)
 */
export function logEnvironmentStatus(): void {
  if (import.meta.env.DEV) {
    console.log(
      "✅ Environment variables loaded:",
      Object.keys(import.meta.env).filter((key) =>
        key.startsWith("VITE_FIREBASE"),
      ),
    );
  }
}
