
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import User from "../models/user.model.js";
import Organisation from "../models/organisation.model.js";

// Generate URL-friendly slug
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Generate unique organization key
const generateOrganisationKey = () => {
  return `CWS-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
};

// CREATE ORGANIZATION + INITIAL ADMIN
export const createOrganizationService = async ({
  organizationName,
  organizationEmail,
  slug,
  adminName,
  adminEmail,
  adminPassword,
}) => {
  // 1. Validate required fields
  if (
    !organizationName ||
    !organizationEmail ||
    !adminName ||
    !adminEmail ||
    !adminPassword
  ) {
    const error = new Error("All fields are required");
    error.statusCode = 400;
    throw error;
  }

  if (adminPassword.length < 8) {
    const error = new Error("Password must be at least 8 characters");
    error.statusCode = 400;
    throw error;
  }

  const normalizedOrganizationEmail =
    organizationEmail.toLowerCase().trim();

  const normalizedAdminEmail =
    adminEmail.toLowerCase().trim();

  const organizationSlug =
    slug?.trim().toLowerCase() ||
    generateSlug(organizationName);

  // 2. Generate organization key
  const organizationKey = generateOrganisationKey();
  

  // 3. Start transaction
  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {

      // 4. Check existing admin
      const existingUser = await User.findOne({
        email: normalizedAdminEmail,
      }).session(session);

      if (existingUser) {
        const error = new Error("Admin email already registered");
        error.statusCode = 409;
        throw error;
      }

      // 5. Create organization
      const [organization] = await Organisation.create(
        [
          {
            name: organizationName.trim(),
            email: normalizedOrganizationEmail,
            slug: organizationSlug,
            organizationKey,
            owner: null,
            status: "active",
          },
        ],
        { session }
      );

      // 6. Hash admin password
      const passwordHash = await bcrypt.hash(
        adminPassword,
        12
      );

      // 7. Create initial admin
      const [admin] = await User.create(
        [
          {
            name: adminName.trim(),
            email: normalizedAdminEmail,
            passwordHash,
            role: "admin",
            organization: organization._id,
          },
        ],
        { session }
      );

      // 8. Assign owner
      organization.owner = admin._id;

      await organization.save({ session });

      // 9. Response
      result = {
        organization: {
          id: organization._id,
          name: organization.name,
          email: organization.email,
          slug: organization.slug,
          organizationKey: organization.organizationKey,
          status: organization.status,
        },
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      };
    });

    return result;

  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error(
        "Duplicate organization key, slug or email"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;

  } finally {
    await session.endSession();
  }
};
