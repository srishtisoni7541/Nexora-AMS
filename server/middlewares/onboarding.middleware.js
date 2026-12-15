
import crypto from "crypto";

const onboardingMiddleware = (req, res, next) => {
  const providedKey = req.headers["x-onboarding-key"];
  const expectedKey = process.env.ONBOARDING_SECRET;

  if (!providedKey || !expectedKey) {
    return res.status(403).json({
      success: false,
      message: "Onboarding access denied",
    });
  }

  const providedBuffer = Buffer.from(providedKey);
  const expectedBuffer = Buffer.from(expectedKey);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return res.status(403).json({
      success: false,
      message: "Invalid onboarding credentials",
    });
  }

  next();
};

export default onboardingMiddleware;
