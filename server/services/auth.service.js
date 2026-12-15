
import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import Organisation from "../models/organisation.model.js";

import { generateAccessToken } from "../utils/jwt.util.js";

// ================= REGISTER SERVICE =================

export const registerService = async ({
  name,
  email,
  password,
  organizationKey,
}) => {
  // 1. Validate required fields
  if (!name || !email || !password || !organizationKey) {
    const error = new Error("All fields are required");
    error.statusCode = 400;
    throw error;
  }

  // 2. Validate password
  if (password.length < 8) {
    const error = new Error(
      "Password must contain at least 8 characters"
    );
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();

  // 3. Find organization
  const organization = await Organisation.findOne({
    organizationKey: organizationKey.trim().toUpperCase(),
    isActive: true,
  });

  if (!organization) {
    const error = new Error("Invalid organization key");
    error.statusCode = 404;
    throw error;
  }

  // 4. Check existing user in organization
  const existingUser = await User.findOne({
    email: normalizedEmail,
    organization: organization._id,
  });

  if (existingUser) {
    const error = new Error("Email already registered in this organization");
    error.statusCode = 409;
    throw error;
  }

  // 5. Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // 6. Create employee
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "employee",
    organization: organization._id,
  });

  // 7. Return response
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organization: {
      id: organization._id,
      name: organization.name,
    },
  };
};


// ================= LOGIN SERVICE =================

export const loginService = async ({
  email,
  password,
  organizationKey,
}) => {
  // 1. Validate input
  if (!email || !password || !organizationKey) {
    const error = new Error(
      "Email, password and organization key are required"
    );
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();

  // 2. Find organization
  const organization = await Organisation.findOne({
    organizationKey: organizationKey.trim().toUpperCase(),
    isActive: true,
  });

  if (!organization) {
    const error = new Error("Invalid organization key");
    error.statusCode = 401;
    throw error;
  }

  // 3. Find user inside organization
  const user = await User.findOne({
    email: normalizedEmail,
    organization: organization._id,
  }).select("+passwordHash");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 4. Check user status
  if (user.isActive === false) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // 5. Verify password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 6. Generate access token
  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
    organization: organization._id.toString(),
  });

  // 7. Return sanitized response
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
