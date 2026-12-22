import {
  loginService,
  logoutService,
  getCurrentUserService,
  changePasswordService,
  getMyProfileService,
  updateMyProfileService,
} from "../services/auth.service.js";

const formatProfileResponse = (user) => {
  // IMPORTANT: Image data ko toObject() se pehle read karna hai.
  const imageData = user.profileImage?.data;

  let imageBuffer = null;

  if (Buffer.isBuffer(imageData)) {
    imageBuffer = imageData;
  } else if (imageData instanceof Uint8Array) {
    imageBuffer = Buffer.from(imageData);
  } else if (imageData && typeof imageData.value === "function") {
    // Handles BSON Binary data
    imageBuffer = Buffer.from(imageData.value(true));
  } else if (imageData?.type === "Buffer" && Array.isArray(imageData.data)) {
    imageBuffer = Buffer.from(imageData.data);
  } else if (Array.isArray(imageData)) {
    imageBuffer = Buffer.from(imageData);
  }

  console.log("FORMATTER IMAGE TYPE:", imageData?.constructor?.name);
  console.log("FORMATTER BUFFER LENGTH:", imageBuffer?.length);

  const profile = user.toObject
    ? user.toObject()
    : { ...user };

  profile.profileImage =
    imageBuffer?.length > 0
      ? `data:${user.profileImage.contentType || "image/webp"};base64,${imageBuffer.toString("base64")}`
      : null;

  return profile;
};

export const loginController = async (req, res, next) => {
  try {
    const { email, password, organizationKey } = req.body;

    const result = await loginService({
      email,
      password,
      organizationKey,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    await logoutService(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUserController = async (req, res, next) => {
  try {
    const user = await getCurrentUserService(req.user._id);

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: formatProfileResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    await changePasswordService(req.user._id, currentPassword, newPassword);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProfileController = async (req, res, next) => {
  try {
    const user = await getMyProfileService(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: formatProfileResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfileController = async (req, res, next) => {
  try {
    console.log("IMAGE FILE:", req.file);
    console.log("BODY:", req.body);

    const user = await updateMyProfileService(
      req.user._id,
      req.body,
      req.file || null,
    );

    const formattedProfile = formatProfileResponse(user);

    console.log(
      "Formatted image length:",
      formattedProfile.profileImage?.length,
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: formattedProfile,
    });
  } catch (error) {
    next(error);
  }
};
