import { ROLES } from "../constants/roles.js";

export const tenantMiddleware = (
  req,
  res,
  next
) => {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  // Super Admin can operate at platform level.
  if (
    req.auth.role === ROLES.SUPER_ADMIN
  ) {
    req.tenant_id = null;
    return next();
  }

  if (!req.auth.school_id) {
    return res.status(403).json({
      success: false,
      message:
        "User is not associated with a school",
    });
  }

  req.tenant_id = req.auth.school_id;

  next();
};