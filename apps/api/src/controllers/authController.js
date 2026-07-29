import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { env } from "../config/env.js";

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email },
    env.jwt.secret || "development-secret",
    {
      expiresIn: env.jwt.expiresIn,
    },
  );

export const registerUser = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    if (
      !fullName ||
      typeof fullName !== "string" ||
      fullName.trim().length < 2
    ) {
      return res.status(400).json({ message: "Full name is required" });
    }

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email,
      password,
    });
    const token = signToken(user);

    return res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.validPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(user);
    return res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res) => {
  return res.status(200).json({ user: req.user });
};
