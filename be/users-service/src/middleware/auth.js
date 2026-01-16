import createLogger from '../utils/logger.js';

const logger = createLogger();

export default function createAuthMiddleware({ security }) {
  return (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer Token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied: Please log in first"
      });
    }

    try {
      const decoded = security.verifyToken(token);
      if (!decoded || !decoded.id) {
        throw new Error("Token is invalid or missing user ID");
      }

      req.user = decoded; 
      
      next();
    } catch (err) {
      logger.error(`Token Verification Failure: ${err.message}`);
      
      res.status(403).json({
        success: false,
        message: "Invalid or expired token, please log in again"
      });
    }
  };
}