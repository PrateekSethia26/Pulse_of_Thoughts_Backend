// The Controller folder will consits of the functions or logic for our website that is the backend logic

import { User } from "../models/user.model.js";
import { v2 as cloudinary } from "cloudinary";
import bcrypt from "bcryptjs";
import createTokenAndSaveCookies from "../jwt/AuthToken.js";

export const register = async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({ message: "Your photo is required" });
    }

    const { photo } = req.files; // Accepting the photo
    const allowedFormats = [
      "image/jpg",
      "image/png",
      "image/jpeg",
      "image/webp",
    ]; // Allowed formats for the photo
    if (!allowedFormats.includes(photo.mimetype)) {
      return res
        .status(400)
        .json({ message: "Only jpg, png, jpeg formats are allowed" }); // If the format of the photo is not correct
    }

    const { name, password, role, phone, email, education } = req.body;

    // If we did not recieve any entry
    if (
      !name ||
      !password ||
      !email ||
      !role ||
      !phone ||
      !education ||
      !photo
    ) {
      return res
        .status(400)
        .json({ message: "Please fill the required fields!!" });
    }
    // After this all should be service function(For register)

    // Save the data to the database
    const user = await User.findOne({ email }); // Here we are searching if any data is present with the particular email

    if (user) {
      res.status(400).json({ message: "User Already exist with this email!!" });
    }

    const cloudNaryResponse = await cloudinary.uploader.upload(
      photo.tempFilePath
    );

    if (!cloudNaryResponse || cloudNaryResponse.error) {
      // console.log(cloudNaryResponse.error);
      return res.status(400).json({ message: "Failed to upload the photo!!" });
    }

    const hashPass = await bcrypt.hash(password, 10); // Hashing the password

    // Sending data to database
    const newUser = new User({
      name,
      password: hashPass,
      role,
      phone,
      email,
      education,
      photo: {
        public_id: cloudNaryResponse.public_id, // Saving the photo id
        url: cloudNaryResponse.url, // Saving the photo url
      },
    });
    await newUser.save();

    if (newUser) {
      // If the user is created successfully and await is used so that it will wait for generating token
      const token = await createTokenAndSaveCookies(newUser._id, res); // As newUser get registered so the token function is called with user unique id and response
      // console.log(token);
      res.status(200).json({
        message: "User created successfully!!",
        newUser,
        token: token,
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error!!" });
  }
};

export const login = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (!email || !password || !role) {
      return res.status(400).json({ message: "Please enter all fields!!" });
    }
    const registered_user = await User.findOne({ email }).select("+password");
    if (!registered_user.password) {
      return res.status(400).json({ message: "Password is missing!!" });
    }

    const isMatch = await bcrypt.compare(password, registered_user.password); // Comparing the password with the hashed password
    if (!registered_user || !isMatch) {
      return res.status(400).json({ message: "Invalid email or password!!" });
    }
    if (registered_user.role != role) {
      return res.status(400).json({ message: `Given role ${role} not found` });
    }

    const token = await createTokenAndSaveCookies(registered_user._id, res);
    res.status(200).json({
      message: "User Logged in Successfully",
      user: {
        _id: registered_user._id,
        name: registered_user.name,
        email: registered_user.email,
        role: registered_user.role,
      },
      token: token,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error!!" });
  }
};

export const logout = (req, res) => {
  try {
    res.clearCookie("jwt", { httpOnly: true }); // without http true it also works why
    return res.status(200).json({ message: "Logged out successfully!!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error!!" });
  }
};

export const myProfile = async (req, res) => {
  const user = await req.user; // req.user coming from isAuthenticated file check there (for fetching data from db)
  res.status(200).json(user);
};

export const getAdmin = async (req, res) => {
  const admins = await User.find({ role: "admin" });
  res.status(200).json(admins);
};
