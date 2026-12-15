import { createOrganizationService } from "../services/organisation.service.js";

// CREATE ORGANIZATION CONTROLLER
export const createOrganizationController = async (
  req,
  res,
  next
) => {
  try {
    const result = await createOrganizationService(req.body);

    return res.status(201).json({
      success: true,
      message: "Organization and Admin created successfully",
      data: result,
    });

  } catch (error) {
    next(error);
  }
};
