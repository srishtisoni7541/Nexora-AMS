
import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import Organisation from "../models/organisation.model.js";

import { generateAccessToken } from "../utils/jwt.util.js";

// ================= LOGIN SERVICE =================

export const loginService = async ({
  email,
  password,
  organizationKey,
}) => {
  if (!email || !password || !organizationKey) {
    const error = new Error(
      "Email, password and organization key are required"
    );
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();

  const organization = await Organisation.findOne({
    organizationKey: organizationKey.trim().toUpperCase(),
    isActive: true,
  });

  if (!organization) {
    const error = new Error("Invalid organization key");
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findOne({
    email: normalizedEmail,
    organization: organization._id,
    isDeleted: { $ne: true },
  }).select("+passwordHash");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.isActive === false) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
    organization: organization._id.toString(),
    tokenVersion: user.tokenVersion,
  });

  return {
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organization: {
        id: organization._id,
        name: organization.name,
      },
    },
  };
};

// ================= LOGOUT SERVICE =================

export const logoutService = async (userId) => {
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      isDeleted: { $ne: true },
    },
    {
      $inc: { tokenVersion: 1 },
    },
    { new: true }
  );

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return true;
};

// ================= GET CURRENT USER =================

export const getCurrentUserService = async (userId) => {
  const user = await User.findOne({
    _id: userId,
    isActive: true,
    isDeleted: { $ne: true },
  })
    .select("-passwordHash -tokenVersion")
    .populate("organization", "name");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

// ================= CHANGE PASSWORD =================

export const changePasswordService = async (
  userId,
  currentPassword,
  newPassword
) => {
  if (!currentPassword || !newPassword) {
    const error = new Error(
      "Current password and new password are required"
    );
    error.statusCode = 400;
    throw error;
  }

  if (newPassword.length < 8) {
    const error = new Error(
      "New password must contain at least 8 characters"
    );
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    _id: userId,
    isActive: true,
    isDeleted: { $ne: true },
  }).select("+passwordHash");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!isPasswordValid) {
    const error = new Error("Current password is incorrect");
    error.statusCode = 401;
    throw error;
  }

  const isSamePassword = await bcrypt.compare(
    newPassword,
    user.passwordHash
  );

  if (isSamePassword) {
    const error = new Error(
      "New password must be different from current password"
    );
    error.statusCode = 400;
    throw error;
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);

  // Invalidate all previously issued tokens
  user.tokenVersion += 1;

  await user.save();

  return true;
};
