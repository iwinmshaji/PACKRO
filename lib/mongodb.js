import mongoose from "mongoose";

const connectionString = process.env.DB_CONNECTION_URL;

// Reuse one connection across hot reloads and serverless invocations
let cached = global._mongoose || (global._mongoose = { promise: null });

export const connectDB = async () => {
  if (!connectionString) throw new Error("DB_CONNECTION_URL is not set");
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!cached.promise) {
    cached.promise = mongoose.connect(connectionString, { bufferCommands: false }).catch((err) => {
      cached.promise = null;
      throw err;
    });
  }
  return cached.promise;
};
