import express from "express";
import {
  login,
  register,
  logout,
  myProfile,
  getAdmin,
} from "../controller/user.controller.js";
import { isAuthenticated } from "../middleware/authUser.js";

const router = express.Router();

router.post("/register", register); // Sending one post request for saving the details of user in database

router.post("/login", login);

router.get("/logout", isAuthenticated, logout);

router.get("/my-profile", isAuthenticated, myProfile);

router.get("/get-admin", getAdmin);

// register function is defined in user.controller.js

export default router;



// Give approapiate names to your routes like register_controller_user
