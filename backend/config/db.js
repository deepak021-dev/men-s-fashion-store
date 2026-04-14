import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn("MONGO_URI not set; skipping DB connection");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected");
  } catch (error) {
    console.error("DB connection error", error.message);
    // do not exit; allow server to stay up for frontend tests
  }
};
