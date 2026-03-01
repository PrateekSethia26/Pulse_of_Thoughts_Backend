import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

// Generating token for that particular user Id
const createTokenAndSaveCookies = async (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
  }); // Passing the userId in the form of object

  // jwt is name of the cookie. token is value of the cookie,
  res.cookie("jwt", token, {
    httpOnly: true, // Protects against XSS (Cross-Site Scripting) attacks
    secure: true, // Helps protect against MITM (Man-In-The-Middle) attacks, where an attacker intercepts unencrypted HTTP traffic. Only wrks in Https
    sameSite: "strict", // Protects against CSRF (Cross-Site Request Forgery) attacks, where malicious sites attempt to perform actions on behalf of an authenticated user.
  });

  await User.findByIdAndUpdate(userId, { token }); // Update the user document with the token
  return token;
};

export default createTokenAndSaveCookies;
