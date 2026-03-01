import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken"; // For user authentication and authorization

// Authentication
export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    console.log("Middleware Login token : " + token);
    if (!token) {
      return res.status(401).json({ error: "Unauthorized Access not allowed" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    req.user = user; // So that it can be used in blog.controller

    next(); // For proceeding to next function
  } catch (error) {
    console.log("Error occuring in Authenticating " + error);
    return res.status(401).json({ error: "User not authenticated" });
  }
};

// Authorization

export const isAdmin = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `User with the role ${req.user.role} does not have authorized access`,
      });
    }
    next();
  };
};
