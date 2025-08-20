import { Client, Databases } from "react-native-appwrite";

if (!process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID || !process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID || !process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT) {
  throw new Error("Missing Appwrite project ID, database ID or endpoint");
}

const appwriteConfig = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
  platform: "com.teegreat.chatapp",
  db: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
  col: {
    chatrooms: "68a59dca000f3518d519",
    messages: "68a59da3000f6e45bd4b",
  },
};

const client = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId)
  .setPlatform(appwriteConfig.platform);

const db = new Databases(client);

export { appwriteConfig, client, db };
