export default function createRbacMiddleware(...allowedRoles) {
  return (req, res, next) => {

    const userRole = req.user && req.user.role;
    if (allowedRoles.includes(userRole)) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: `Access denied: Your role (${userRole}) is not authorized to access this resource`
    });
  };
}