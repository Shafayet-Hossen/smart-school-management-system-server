export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // console.log("Allowed Roles:", req.auth);
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!req.auth.role) {
      return res.status(403).json({
        success: false,
        message: "User role not found",
      });
    }

    if (!allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};

// import { ROLE_PERMISSIONS } from "../constants/role-permissions.js";
// export const authorizeRoles = (
//   ...allowedRoles
// ) => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     if(!req.auth)

//     if (
//       !allowedRoles.includes(
//         req.user.role
//       )
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "Access denied",
//       });
//     }

//     next();
//   };
// };

// export const authorizePermission = (
//   permission
// ) => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     const userPermissions =
//       ROLE_PERMISSIONS[
//         req.user.role
//       ] || [];

//     if (
//       !userPermissions.includes(
//         permission
//       )
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "Permission denied",
//       });
//     }

//     next();
//   };
// };
