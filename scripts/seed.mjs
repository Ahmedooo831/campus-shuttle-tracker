import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import admin from "firebase-admin";

dotenv.config({ path: ".env.seed" });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const requiredEnv = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "FIREBASE_DATABASE_URL",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
}

const app = admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
  databaseURL: process.env.FIREBASE_DATABASE_URL,
});

const auth = admin.auth(app);
const firestore = admin.firestore(app);
const database = admin.database(app);

const readJson = async (relativePath) => {
  const filePath = path.join(rootDir, relativePath);
  const content = await fs.readFile(filePath, "utf8");
  return JSON.parse(content);
};

const upsertAuthUsers = async () => {
  const authSeed = await readJson("seed/auth.seed.json");

  for (const user of authSeed.users) {
    try {
      await auth.getUser(user.uid);
      await auth.updateUser(user.uid, {
        displayName: user.displayName,
        email: user.email,
        password: user.password,
      });
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        await auth.createUser({
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          password: user.password,
        });
      } else {
        throw error;
      }
    }

    await auth.setCustomUserClaims(user.uid, {
      role: user.role,
      routeIds: user.routeIds ?? [],
    });
  }
};

const upsertCollection = async (collectionName, docs) => {
  const batch = firestore.batch();

  docs.forEach((doc) => {
    const { id, ...data } = doc;
    const reference = firestore.collection(collectionName).doc(id);
    batch.set(reference, data, { merge: true });
  });

  await batch.commit();
};

const seedFirestore = async () => {
  const firestoreSeed = await readJson("seed/firestore.seed.json");

  for (const [collectionName, docs] of Object.entries(firestoreSeed)) {
    await upsertCollection(collectionName, docs);
  }
};

const seedRealtimeDatabase = async () => {
  const realtimeSeed = await readJson("seed/database.seed.json");
  await database.ref("/").set(realtimeSeed);
};

const run = async () => {
  await upsertAuthUsers();
  await seedFirestore();
  await seedRealtimeDatabase();
  process.stdout.write("Firebase seed completed.\n");
};

run()
  .catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await app.delete();
  });
