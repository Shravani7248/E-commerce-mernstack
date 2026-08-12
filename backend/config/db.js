import mongoose from "mongoose";

const connectDB = async () => {
  try {
    try {
      const uri = (process.env.MONGO_URI || "mongodb://127.0.0.1:27017/huxnStore").replace(/'/g, "").trim();
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log(`Successfully connected to local MongoDB 👍`);
      return;
    } catch (localErr) {
      console.log("Local MongoDB not detected. Starting in-memory MongoDB server...");
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      let mongoServer;
      try {
        mongoServer = await MongoMemoryServer.create({
          binary: { version: "6.0.12" },
        });
      } catch (memErr) {
        console.log("Notice: Starting MongoMemoryServer with default binary options...");
        mongoServer = await MongoMemoryServer.create();
      }
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`Successfully connected to In-Memory MongoDB 👍 (${mongoUri})`);
    }
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
