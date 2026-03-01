// The Controller folder will consits of the functions or logic for our website that is the backend logic

import { Blog } from "../models/blog.model.js";
import { v2 as cloudinary } from "cloudinary";
import bcrypt from "bcryptjs";
import createTokenAndSaveCookies from "../jwt/AuthToken.js";
import mongoose from "mongoose";

export const createBlog = async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({ message: "Blog Image is required" });
    }

    const { blogImage } = req.files; // Accepting the photo
    const allowedFormats = [
      "image/jpg",
      "image/png",
      "image/jpeg",
      "image/webp",
    ]; // Allowed formats for the photo
    if (!allowedFormats.includes(blogImage.mimetype)) {
      return res
        .status(400)
        .json({ message: "Only jpg, png, jpeg formats are allowed" }); // If the format of the photo is not correct
    }

    const { title, category, about } = req.body;

    // If we did not recieve any entry
    if (!title || !category || !about) {
      return res
        .status(400)
        .json({ message: "Title, Category & About are required fields!!" });
    }

    const adminName = req?.user?.name;
    const adminPhoto = req?.user?.photo?.url;
    const createdBy = req?.user?._id;

    const cloudNaryResponse = await cloudinary.uploader.upload(
      blogImage.tempFilePath
    );

    if (!cloudNaryResponse || cloudNaryResponse.error) {
      console.log(cloudNaryResponse.error);
    }

    // Sending data to database
    const blogData = {
      title,
      category,
      about,
      adminName,
      adminPhoto,
      createdBy,
      blogImage: {
        public_id: cloudNaryResponse.public_id, // Saving the blogImage id
        url: cloudNaryResponse.url, // Saving the blogImage url
      },
    };
    const blog = await Blog.create(blogData);

    res.status(200).json({
      message: "Blog created successfully!!",
      blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error!!" });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params; // Getting the blog id from the params
    const blog = await Blog.findById(id); // Deleting the blog from the database
    if (!blog) {
      return res.status(404).json({ message: "Blog not found!!" });
    }
    await blog.deleteOne();
    return res.status(200).json({ message: "Blog deleted successfully!!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error!!" });
  }
};

export const getAllBlogs = async (req, res) => {
  const allBlogs = await Blog.find();
  res.status(200).json(allBlogs);
};

export const getSingleBlog = async (req, res) => {
  const { id } = req.params; // Blog Id
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: "Invalid blog id!!" }); // Checking if the id is valid
  }
  const blog = await Blog.findById(id);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found!!" });
  }
  res.status(201).json(blog);
};

export const getmyBlogs = async (req, res) => {
  const createdBy = req.user._id; // user id
  const myblogs = await Blog.find({ createdBy });

  res.status(200).json({ myblogs });
};

export const updateBlog = async (req, res) => {
  // const { id } = req.params; // Blog Id
  // if (!mongoose.Types.ObjectId.isValid(id)) {
  //   return res.status(404).json({ message: "Invalid blog id!!" }); // Checking if the id is valid
  // }
  // const updatedBlog = await Blog.findByIdAndUpdate(id, req.body, { new: true });
  // if (!updatedBlog) {
  //   return res.status(404).json({ message: "Blog not found!!" });
  // }

  // res.status(200).json(updatedBlog);

  try {
    const { id } = req.params;
    const { title, category, about } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid blog ID!" });
    }

    let blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found!" });
    }

    // If a new image is uploaded, replace the old one
    if (req.file) {
      if (blog.blogImage?.public_id) {
        // Delete old image from Cloudinary
        await cloudinary.v2.uploader.destroy(blog.blogImage.public_id);
      }

      // Upload new image
      const uploadResult = await cloudinary.v2.uploader.upload(req.file.path);
      console.log(uploadResult);

      blog.blogImage = {
        public_id: uploadResult.public_id,
        url: uploadResult.secure_url,
      };
    }

    // Update other fields
    blog.title = title || blog.title;
    blog.category = category || blog.category;
    blog.about = about || blog.about;

    await blog.save();

    res.status(200).json({ message: "Blog updated successfully!", blog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error! Please try again." });
  }
};
