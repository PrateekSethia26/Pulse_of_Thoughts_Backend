// It consists of the schema of our database in which we will be storing the data in MongoDB

import mongoose from "mongoose";
import validator from "validator";

const userSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    validate: [validator.isEmail, "Please enter a valid email"], // For verifying wether the email is correct or not
  },
  phone: {
    type: Number,
    required: true,
    minlength: 10,
    // unique: true,
  },
  photo: {
    public_id: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },

  education: {
    type: String,
    required: true,
  },

  role: {
    type: String,
    required: true,
    enum: ["user", "admin"],
  },

  password: {
    type: String,
    required: true,
    select: false, // by default password will not be shown
    minlength: 8,
  },

  token: {
    type: String,
  },

  // Timestamp when the particular entry is added, updated or deleted
  createdAt: {
    type: Date,
    default: Date.now, // takes present date by deault
    select: false,
  },
});

export const User = mongoose.model("User", userSchema); // Here we are saving the schema in the User variable and then exporting it
