export const superAdminTest = (req, res) => {
  res.json({
    success: true,
    message: "Super Admin access granted",
    auth: req.auth,
  });
};

export const schoolAdminTest = (req, res) => {
  res.json({
    success: true,
    message: "School Admin access granted",
    auth: req.auth,
  });
};

export const teacherTest = (req, res) => {
  res.json({
    success: true,
    message: "Teacher access granted",
    auth: req.auth,
  });
};

export const studentTest = (req, res) => {
  res.json({
    success: true,
    message: "Student access granted",
    auth: req.auth,
  });
};

export const parentTest = (req, res) => {
  res.json({
    success: true,
    message: "Parent access granted",
    auth: req.auth,
  });
};