import {
  loginService,
  logoutService,
  getCurrentUserService,
  changePasswordService,
  getMyProfileService,
  updateMyProfileService,
} from "../services/auth.service.js";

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
      data: user,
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
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfileController = async (req, res, next) => {
  try {
    const user = await updateMyProfileService(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
