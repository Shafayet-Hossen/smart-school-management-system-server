import { getDb } from "../database/mongodb.js";


export const createParent = async (req, res) => {
  try {
    const db = getDb();

    const {
      name,
      email,
      phone,
      occupation,
      address,
      relationship
    } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Parent name is required"
      });
    }

    const parent_id = `PAR-${Date.now()}`;

    const parent = {
      parent_id: parent_id,

      school_id: req.auth.school_id,

      user_id: null,

      firebase_uid: null,

      name: name.trim(),

      email: email?.trim().toLowerCase() || null,

      phone: phone?.trim() || null,

      occupation: occupation?.trim() || null,

      address: address?.trim() || null,

      relationship:
        relationship?.trim() || null,

      student_ids: [],

      status: "active",

      created_at: new Date(),

      updated_at: new Date()
    };

    await db
      .collection("parents")
      .insertOne(parent);

    return res.status(201).json({
      success: true,
      message: "Parent created successfully",
      data: parent
    });

  } catch (error) {
    console.error(
      "Create parent error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create parent"
    });
  }
};

export const getParents = async (req, res) => {
  try {
    const db = getDb();

    const parents = await db
      .collection("parents")
      .find({
        school_id: req.auth.school_id
      })
      .sort({
        created_at: -1
      })
      .toArray();

    return res.status(200).json({
      success: true,
      data: parents
    });

  } catch (error) {
    console.error(
      "Get parents error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get parents"
    });
  }
};

export const getParent = async (req, res) => {
  try {
    const db = getDb();

    const { parent_id } = req.params;

    const parent = await db
      .collection("parents")
      .findOne({
        school_id: req.auth.school_id,
        parent_id: parent_id
      });

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: parent
    });

  } catch (error) {
    console.error(
      "Get parent error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get parent"
    });
  }
};

export const updateParent = async (req, res) => {
  try {
    const db = getDb();

    const { parent_id } = req.params;

    const {
      name,
      email,
      phone,
      occupation,
      address,
      relationship
    } = req.body;

    const updateData = {
      updated_at: new Date()
    };

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (email !== undefined) {
      updateData.email =
        email.trim().toLowerCase();
    }

    if (phone !== undefined) {
      updateData.phone = phone.trim();
    }

    if (occupation !== undefined) {
      updateData.occupation =
        occupation.trim();
    }

    if (address !== undefined) {
      updateData.address =
        address.trim();
    }

    if (relationship !== undefined) {
      updateData.relationship =
        relationship.trim();
    }

    const result = await db
      .collection("parents")
      .findOneAndUpdate(
        {
          school_id: req.auth.school_id,
          parent_id: parent_id
        },
        {
          $set: updateData
        },
        {
          returnDocument: "after"
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Parent not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parent updated successfully",
      data: result
    });

  } catch (error) {
    console.error(
      "Update parent error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update parent"
    });
  }
};

export const deleteParent = async (req, res) => {
  try {
    const db = getDb();

    const { parent_id } = req.params;

    const result = await db
      .collection("parents")
      .deleteOne({
        school_id: req.auth.school_id,
        parent_id: parent_id
      });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Parent not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parent deleted successfully"
    });

  } catch (error) {
    console.error(
      "Delete parent error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete parent"
    });
  }
};

export const assignStudentToParent = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { parent_id } = req.params;

    const {
      student_id
    } = req.body;

    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: "student_id is required"
      });
    }

    const student = await db
      .collection("students")
      .findOne({
        school_id: req.auth.school_id,
        student_id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const parent = await db
      .collection("parents")
      .findOne({
        school_id: req.auth.school_id,
        parent_id: parent_id
      });

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent not found"
      });
    }

    await db
      .collection("parents")
      .updateOne(
        {
          school_id: req.auth.school_id,
          parent_id: parent_id
        },
        {
          $addToSet: {
            student_ids: student_id
          },
          $set: {
            updated_at: new Date()
          }
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "Student assigned to parent successfully"
    });

  } catch (error) {
    console.error(
      "Assign student to parent error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to assign student"
    });
  }
};

export const removeStudentFromParent = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { parent_id, student_id } =
      req.params;

    const result = await db
      .collection("parents")
      .updateOne(
        {
          school_id: req.auth.school_id,
          parent_id: parent_id
        },
        {
          $pull: {
            student_ids: student_id
          },
          $set: {
            updated_at: new Date()
          }
        }
      );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Parent not found"
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Student removed from parent successfully"
    });

  } catch (error) {
    console.error(
      "Remove student error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to remove student"
    });
  }
};

export const getMyChildren = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const parent = await db
      .collection("parents")
      .findOne({
        school_id: req.auth.school_id,
        user_id: req.auth.user_id
      });

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent profile not found"
      });
    }

    const students = await db
      .collection("students")
      .find({
        school_id: req.auth.school_id,
        student_id: {
          $in: parent.student_ids || []
        }
      })
      .toArray();

    return res.status(200).json({
      success: true,
      data: students
    });

  } catch (error) {
    console.error(
      "Get my children error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get children"
    });
  }
};

