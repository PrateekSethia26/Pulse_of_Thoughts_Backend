// It consists of the schema of our database in which we will be storing the data in MongoDB

import mongoose from "mongoose";

const blogSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  blogImage: {
    public_id: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },

  category: {
    type: String,
    required: true,
  },

  about: {
    type: String,
    required: true,
    minlength: [200, "Should Contain at least 200 characters"],
  },

  adminName: {
    type: String,
  },

  adminPhoto: {
    // As it is already present in db so we will fetch it from there
    type: String,
  },

  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },

  // Timestamp when the particular entry is added, updated or deleted
  createdAt: {
    type: Date,
    default: Date.now, // takes present date by deault
    select: false,
  },
});

export const Blog = mongoose.model("Blog", blogSchema); // Here we are saving the schema in the User variable and then exporting it
