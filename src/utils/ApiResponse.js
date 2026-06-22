export const sendSuccessResponse = (statusCode, message, data) => {
  return {
    success: true,
    statusCode,
    message,
    data,
  };
};

export const sendErrorResponse = (statusCode, message, errors = [], data = null) => {
  return {
    success: false,
    statusCode,
    message,
    errors,
    data,
  };
};

export default { sendSuccessResponse, sendErrorResponse };
