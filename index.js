import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import fileUpload from "express-fileupload";
import cloudinary from "cloudinary";
import cookieParser from "cookie-parser";

import userRoute from "./routes/user.route.js";
import blogRoute from "./routes/blog.route.js";

import cors from "cors";

const app = express();
dotenv.config();

const port = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL;

//middleware
app.use(express.json()); // We are reciving the json data so we will use this middleware
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

// file upload middleware
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  }),
);

// DB (Need to make class)
// try {
//   mongoose.connect(MONGO_URL);
//   console.log("Connected to DB");
// } catch (error) {
//   console.log(error);
// }

mongoose
  .connect(MONGO_URL)
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.error("DB connection error:", err));

// defining Routes ( define the version also app.use("/v1/..."))
app.use("/api/users", userRoute); // Here it will go user.route.js and call register function
app.use("/api/blog", blogRoute);

// CloudNary (Need to make class or a function need to be made)
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_SECRET_KEY, // Click 'View API Keys' above to copy your API secret
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
