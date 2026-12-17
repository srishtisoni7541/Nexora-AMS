
import { toast } from "sonner";

export const showSuccess = (message) => {
  toast.success(message);
};

export const showError = (message) => {
  toast.error(message);
};

export const showInfo = (message) => {
  toast.info(message);
};

export const getFriendlyError = (error) => {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;

  if (!error.response) {
    return "Unable to connect to the server. Please check your internet and try again.";
  }

  const friendlyMessages = {
    400: "Some information is missing or incorrect. Please check the form.",
    401: "Your login details are incorrect or your session has expired.",
    403: "You don't have permission to perform this action.",
    404: "The requested information could not be found.",
    409: "This information is already registered. Please use different details.",
    422: "Some information could not be processed. Please check your entries.",
    429: "Too many attempts. Please wait a moment and try again.",
    500: "Something went wrong on our server. Please try again later.",
    503: "The service is temporarily unavailable. Please try again shortly.",
  };

  // Prefer readable server messages, but avoid exposing technical errors.
  if (serverMessage && serverMessage.length <= 150) {
    const readableMessages = {
      "All fields are required": "Please fill in all required fields.",
      "Password must be at least 8 characters":
        "Your password must contain at least 8 characters.",
      "Admin email already registered":
        "This admin email is already registered. Try another email.",
      "Invalid organization key":
        "The organization key is incorrect. Please check and try again.",
      "Invalid email or password":
        "The email or password is incorrect. Please try again.",
      "Your account is inactive":
        "Your account is currently inactive. Please contact your administrator.",
      "Session expired. Please login again":
        "Your session has expired. Please log in again.",
    };

    if (readableMessages[serverMessage]) {
      return readableMessages[serverMessage];
    }

    // Don't expose technical server messages to end users.
    if (!/error:|exception|stack|mongodb|mongoose|cast to|econn|jwt/i.test(serverMessage)) {
      return serverMessage;
    }
  }

  return friendlyMessages[status] ||
    "Something went wrong. Please try again.";
};
