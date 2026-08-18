export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  SCHOOL_ADMIN: "school_admin",
  TEACHER: "teacher",
  STUDENT: "student",
  PARENT: "parent",
});
export const ALL_ROLES = Object.values(ROLES);

export const SCHOOL_USER_ROLES = Object.freeze([
  ROLES.TEACHER,
  ROLES.STUDENT,
  ROLES.PARENT,
]);