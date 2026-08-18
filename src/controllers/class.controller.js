import { getDb } from "../database/mongodb.js";


export const createClass = async (req, res) => {
  try {
    const db = getDb();

    const {
      class_name,
      class_code,
      class_description,
    } = req.body;

    if (!class_name || !class_code) {
      return res.status(400).json({
        success: false,
        message: "Class name and class code are required",
      });
    }

    const normalizedName = class_name.trim();
    const normalizedCode = class_code.trim().toUpperCase();

    const existingClass = await db
      .collection("academic_classes")
      .findOne({
        school_id: req.auth.school_id,
        $or: [
          { class_name: normalizedName },
          { class_code: normalizedCode },
        ],
      });

    if (existingClass) {
      return res.status(409).json({
        success: false,
        message:
          "A class with this name or code already exists",
      });
    }

    const classCount = await db
      .collection("academic_classes")
      .countDocuments({
        school_id: req.auth.school_id,
      });

    const class_id =
      `CLS-${String(classCount + 1).padStart(4, "0")}`;

    const now = new Date();

    const classDocument = {
      class_id: class_id,
      school_id: req.auth.school_id,

      class_name: normalizedName,
      class_code: normalizedCode,

      description:
        class_description?.trim() || null,

      status: "active",

      created_at: now,
      updated_at: now,
    };

    await db.collection("academic_classes").insertOne(
      classDocument
    );

    return res.status(201).json({
      success: true,
      message: "Class created successfully",
      data: classDocument,
    });

  } catch (error) {
    console.error(
      "Create class error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create class",
    });
  }
};

export const getClasses = async (req, res) => {
  try {
    const db = getDb();

    const classes = await db
      .collection("academic_classes")
      .find({
        school_id: req.auth.school_id,
        status: "active",
      })
      .sort({
        class_name: 1,
      })
      .toArray();

    return res.status(200).json({
      success: true,
      data: classes,
    });

  } catch (error) {
    console.error(
      "Get classes error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve classes",
    });
  }
};

export const getClassById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { class_id } = req.params;

    if (!class_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID is required",
      });
    }

    const classDocument = await db
      .collection("academic_classes")
      .findOne({
        class_id: class_id,
        school_id: req.auth.school_id,
      });

    if (!classDocument) {
      return res.status(404).json({
        success: false,
        message: "Class not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: classDocument,
    });

  } catch (error) {
    console.error(
      "Get class error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve class",
    });
  }
};

export const updateClass = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { class_id } = req.params;

    if (!class_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID is required",
      });
    }

    const {
      class_name,
      class_code,
      class_description,
      status,
    } = req.body;

    const updateData = {};

    if (class_name !== undefined) {
      updateData.class_name = class_name.trim();
    }

    if (class_code !== undefined) {
      updateData.class_code =
        class_code.trim().toUpperCase();
    }

    if (class_description !== undefined) {
      updateData.class_description =
        class_description.trim();
    }

    if (status !== undefined) {
      const allowedStatuses = [
        "active",
        "inactive",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid class status",
        });
      }

      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "No fields provided for update",
      });
    }

    updateData.updated_at = new Date();

    const result = await db
      .collection("academic_classes")
      .findOneAndUpdate(
        {
          class_id: class_id,
          school_id: req.auth.school_id,
        },
        {
          $set: updateData,
        },
        {
          returnDocument: "after",
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Class not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Class updated successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Update class error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update class",
    });
  }
};

export const deleteClass = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { class_id } = req.params;

    if (!class_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID is required",
      });
    }

    const result = await db
      .collection("academic_classes")
      .findOneAndUpdate(
        {
          class_id: class_id,
          school_id: req.auth.school_id,
          status: "active",
        },
        {
          $set: {
            status: "inactive",
            updated_at: new Date(),
          },
        },
        {
          returnDocument: "after",
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Class not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Class deleted successfully",
      data: {
        class_id: result.class_id,
        status: result.status,
      },
    });

  } catch (error) {
    console.error(
      "Delete class error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete class",
    });
  }
};

