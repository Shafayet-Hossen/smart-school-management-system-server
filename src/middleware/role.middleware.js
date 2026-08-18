import { requireRoles } from "./rbac.middleware.js";
import { ROLES } from "../constants/roles.js";

export const requireSuperAdmin =
  requireRoles(ROLES.SUPER_ADMIN);

export const requireSchoolAdmin =
  requireRoles(ROLES.SCHOOL_ADMIN);

export const requireTeacher =
  requireRoles(ROLES.TEACHER);

export const requireStudent =
  requireRoles(ROLES.STUDENT);

export const requireParent =
  requireRoles(ROLES.PARENT);

export const requireSchoolAdminOrTeacher =
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  );