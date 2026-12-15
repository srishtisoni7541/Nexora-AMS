
import User from "../models/user.model.js";
import Organisation from "../models/organisation.model.js";
import { verifyAccessToken } from "../utils/jwt.util.js";

const authMiddleware = async (req, res, next) => {
  try {
    // 1. Get token
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify JWT
    const decoded = verifyAccessToken(token);

    if (
      !decoded.userId ||
      !decoded.organization ||
      typeof decoded.tokenVersion !== "number"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    // 3. Find user
    const user = await User.findOne({
      _id: decoded.userId,
      organization: decoded.organization,
    }).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Please login again.",
      });
    }

    // 4. Check account status
    if (user.isActive === false || user.isDeleted === true) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or archived",
      });
    }

    // 5. Check token version
    if (user.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    // 6. Verify organization
    const organization = await Organisation.findOne({
      _id: user.organization,
      isActive: true,
    });

    if (!organization) {
      return res.status(403).json({
        success: false,
        message: "Organization is inactive",
      });
    }

    // 7. Attach data to request
    req.user = user;
    req.organization = organization;

    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    next(error);
  }
};

export default authMiddleware;
