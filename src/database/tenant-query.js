export const tenantFilter = (
  req,
  additionalFilter = {}
) => {
  if (!req.user) {
    throw new Error(
      "Authenticated user required"
    );
  }

  // Super Admin is not restricted to
  // one school by default.
  if (
    req.user.role === "super_admin"
  ) {
    return additionalFilter;
  }

  if (!req.tenantId) {
    throw new Error(
      "Tenant ID is missing"
    );
  }

  return {
    school_id: req.tenantId,
    ...additionalFilter,
  };
};