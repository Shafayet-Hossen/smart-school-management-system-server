import { getDb } from "../database/mongodb.js";


export const createSubject = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const {
      subject_name,
      subject_code,
      subject_description,
    } = req.body;

    if (!subject_name || !subject_code) {
      return res.status(400).json({
        success: false,
        message:
          "Subject name and code are required",
      });
    }

    const normalizedName = subject_name.trim();
    const normalizedCode =
      subject_code.trim().toUpperCase();

    const existingSubject = await db
      .collection("subjects")
      .findOne({
        school_id: req.auth.school_id,
        subject_code: normalizedCode,
      });

    if (existingSubject) {
      return res.status(409).json({
        success: false,
        message:
          "A subject with this code already exists",
      });
    }

    const subjectCount = await db
      .collection("subjects")
      .countDocuments({
        school_id: req.auth.school_id,
      });

    const subject_id =
      `SUB-${String(subjectCount + 1).padStart(4, "0")}`;

    const now = new Date();

    const subjectDocument = {
      subject_id: subject_id,
      school_id: req.auth.school_id,

      subject_name: normalizedName,
      subject_code: normalizedCode,

      subject_description:
        subject_description?.trim() || null,

      status: "active",

      created_at: now,
      updated_at: now,
    };

    await db
      .collection("subjects")
      .insertOne(subjectDocument);

    return res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subjectDocument,
    });

  } catch (error) {
    console.error(
      "Create subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create subject",
    });
  }
};

export const getSubjects = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const subjects = await db
      .collection("subjects")
      .find({
        school_id: req.auth.school_id,
        status: "active",
      })
      .sort({
        subject_name: 1,
      })
      .toArray();

    return res.status(200).json({
      success: true,
      data: subjects,
    });

  } catch (error) {
    console.error(
      "Get subjects error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve subjects",
    });
  }
};

export const getSubjectById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { subject_id } = req.params;

    if (!subject_id) {
      return res.status(400).json({
        success: false,
        message: "Subject ID is required",
      });
    }

    const subject = await db
      .collection("subjects")
      .findOne({
        subject_id: subject_id,
        school_id: req.auth.school_id,
      });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: subject,
    });

  } catch (error) {
    console.error(
      "Get subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve subject",
    });
  }
};

export const updateSubject = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { subject_id } = req.params;

    const {
      subject_name,
      subject_code,
      subject_description,
      status,
    } = req.body;

    const updateData = {};

    if (subject_name !== undefined) {
      updateData.subject_name = subject_name.trim();
    }

    if (subject_code !== undefined) {
      updateData.subject_code =
        subject_code.trim().toUpperCase();
    }

    if (subject_description !== undefined) {
      updateData.subject_description =
        subject_description.trim();
    }

    if (status !== undefined) {
      const allowedStatuses = [
        "active",
        "inactive",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subject status",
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
      .collection("subjects")
      .findOneAndUpdate(
        {
          subject_id: subject_id,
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
        message: "Subject not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Update subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update subject",
    });
  }
};

export const deleteSubject = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { subject_id } = req.params;

    const result = await db
      .collection("subjects")
      .findOneAndUpdate(
        {
          subject_id: subject_id,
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
        message: "Subject not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
      data: {
        subject_id: result.subject_id,
        status: result.status,
      },
    });

  } catch (error) {
    console.error(
      "Delete subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete subject",
    });
  }
};
