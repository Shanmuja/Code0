import mongoose from "mongoose";
import { createApp } from "./app.js";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/borrow-board";
await mongoose.connect(uri);
const app = createApp();
app.listen(3001, "127.0.0.1", () => {
  console.log("Borrow Board API listening on http://127.0.0.1:3001");
});
