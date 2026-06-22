import { sendErrorResponse } from '../utils/ApiResponse.js';

export const notFoundHandler = (_req, res) => {
  return res.status(404).json(
    sendErrorResponse(404, 'Route not found', [], null)
  );
};

export default notFoundHandler;
