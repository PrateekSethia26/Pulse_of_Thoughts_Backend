import express from "express";
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getSingleBlog,
  getmyBlogs,
  updateBlog,
} from "../controller/blog.controller.js";
import { isAdmin, isAuthenticated } from "../middleware/authUser.js";

const router = express.Router();

router.post("/createBlog", isAuthenticated, isAdmin("admin"), createBlog); // isAuthenticated is called to verify if user is logged in then he can create blog

router.delete("/deleteBlog/:id", isAuthenticated, isAdmin("admin"), deleteBlog);

router.get("/all-Blogs", getAllBlogs);

router.get("/single-Blog/:id", isAuthenticated, getSingleBlog);

router.get("/my-Blogs", isAuthenticated, isAdmin("admin"), getmyBlogs);

router.put("/updateBlog/:id", isAuthenticated, isAdmin("admin"), updateBlog);

export default router;
