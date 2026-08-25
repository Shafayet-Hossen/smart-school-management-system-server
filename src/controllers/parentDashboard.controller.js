import { getDb } from "../database/mongodb.js";

import {
  getAuthorizedParentChild
} from "../utils/parentAccess.js";

export const getMyChildrenAttendance = async (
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

    const attendance =
      await db.collection("attendance")
        .aggregate([
          {
            $match: {
              school_id: req.auth.school_id,
              student_id: {
                $in: parent.student_ids || []
              }
            }
          },

          {
            $group: {
              _id: {
                student_id: "$student_id",
                status: "$status"
              },

              count: {
                $sum: 1
              }
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: attendance
    });

  } catch (error) {
    console.error(
      "Parent attendance error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get attendance"
    });
  }
};

export const getMyChildAttendance = async (
  req,
  res
) => {
  try {
    const { student_id } = req.params;

    const db = getDb();

    const {
      parent,
      student
    } = await getAuthorizedParentChild(
      req,
      student_id
    );

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent profile not found"
      });
    }

    if (!student) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to access this student"
      });
    }

    const attendance = await db
      .collection("attendance")
      .find({
        school_id: req.auth.school_id,
        student_id: student_id
      })
      .sort({
        date: -1
      })
      .toArray();

    let present = 0;
    let absent = 0;
    let late = 0;

    attendance.forEach((record) => {
      if (record.status === "present") {
        present++;
      }

      if (record.status === "absent") {
        absent++;
      }

      if (record.status === "late") {
        late++;
      }
    });

    const total =
      present + absent + late;

    const attendancePercentage =
      total > 0
        ? (present / total) * 100
        : 0;

    return res.status(200).json({
      success: true,

      data: {
        student_id: student_id,

        present,
        absent,
        late,
        total,

        attendance_percentage:
          Number(
            attendancePercentage.toFixed(2)
          ),

        records: attendance
      }
    });

  } catch (error) {
    console.error(
      "Get child attendance error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get child attendance"
    });
  }
};

