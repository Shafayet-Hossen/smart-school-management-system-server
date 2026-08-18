export const validateStudent = (data) => {
  const errors = {};

  if (!data.first_name || data.first_name.trim() === "") {
    errors.first_name = "First name is required";
  }

  if (!data.last_name || data.last_name.trim() === "") {
    errors.last_name = "Last name is required";
  }

  if (!data.email || data.email.trim() === "") {
    errors.email = "Email is required";
  }

  if (!data.class_id || data.class_id.trim() === "") {
    errors.class_id = "Class is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};