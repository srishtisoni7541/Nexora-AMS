import { loginService, registerService } from "../services/auth.service.js";


export const registerController = async (req, res, next) => {
  try {
    const user = await registerService(req.body);

    return res.status(201).json({
      success: true,
      message: "Employee registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};



export const loginController = async (req, res, next) => {
  try {
    const { email, password, organizationKey } = req.body;

    const result = await loginService({
      email,
      password,
      organizationKey
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

