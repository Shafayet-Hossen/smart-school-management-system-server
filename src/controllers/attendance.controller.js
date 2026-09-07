import { getDb } from "../database/mongodb.js";
import { getAttendance, getAttendanceSummary } from "../services/attendanceService.js";



export const getAttendanceController = async (
  req,
  res
) => {
  try {
    const attendance =
      await getAttendance(
        req.auth,
        {
          date: req.query.date,
          class_id:
            req.query.class_id,
          section_id:
            req.query.section_id,
        }
      );

    return res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    console.error(
      "Get attendance error:",
      error
    );

    if (error.statusCode) {
      return res.status(
        error.statusCode
      ).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Failed to load attendance.",
    });
  }
};

export const getAttendanceSummaryController =
  async (req, res) => {
    try {
      const summary =
        await getAttendanceSummary(
          req.auth,
          {
            date: req.query.date,
            class_id:
              req.query.class_id,
            section_id:
              req.query.section_id,
          }
        );

      return res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      console.error(
        "Get attendance summary error:",
        error
      );

      if (error.statusCode) {
        return res.status(
          error.statusCode
        ).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message:
          "Failed to load attendance summary.",
      });
    }
  };

// const generateAttendanceId = () => {
//   return `ATT-${Date.now()}-${Math.floor(
//     Math.random() * 1000
//   )}`;
// };

// export const createAttendance = async (req, res) => {
//   try {
//     const db = getDb();

//     const {
//       student_id,
//       class_id,
//       subject_id,
//       // date,
//       status,
//       remarks = ""
//     } = req.body;
//     const date = new Date();
//     // console.log("id",student_id);
//     // console.log("class_id",class_id);
//     // console.log("subject_id",subject_id);
//     // console.log("date",date);
//     // console.log("status",status);
//     const school_id = req.auth.school_id;

//     if (
//       !student_id ||!class_id ||!date ||!status
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "student_id, class_id, date and status are required"
//       });
//     }

//     const validStatuses = [
//       "present",
//       "absent",
//       "late",
//       "excused"
//     ];

//     if (!validStatuses.includes(status)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid attendance status"
//       });
//     }

//     const student =
//       await db.collection("students").findOne({
//         school_id,
//         student_id,
//         status: "active"
//       });

//     if (!student) {
//       return res.status(404).json({
//         success: false,
//         message: "Student not found"
//       });
//     }

//     if (student.class_id !== class_id) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Student does not belong to this class"
//       });
//     }

//     const attendance = {
//       attendance_id: generateAttendanceId(),

//       school_id,

//       student_id,

//       class_id,

//       subject_id: subject_id || null,

//       teacher_id:
//         req.auth.teacher_id || null,

//       date,

//       status,

//       marked_by:
//         req.auth.user_id,

//       method: "manual",

//       remarks,

//       created_at: new Date(),

//       updated_at: new Date()
//     };

//     await db.collection("attendance").insertOne(
//       attendance
//     );

//     return res.status(201).json({
//       success: true,
//       message: "Attendance created successfully",
//       data: attendance
//     });

//   } catch (error) {
//     console.error(
//       "Create attendance error:",
//       error
//     );

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message:
//           "Attendance already exists for this student"
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create attendance"
//     });
//   }
// };

// export const getClassAttendance = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const {
//       class_id,
//       date,
//       subject_id
//     } = req.query;

//     const filter = {
//       school_id: req.auth.school_id
//     };

//     if (class_id) {
//       filter.class_id = class_id;
//     }

//     if (date) {
//       filter.date = date;
//     }

//     if (subject_id) {
//       filter.subject_id = subject_id;
//     }

//     const attendance =
//       await db.collection("attendance")
//         .find(filter)
//         .sort({
//           date: -1
//         })
//         .toArray();

//     return res.status(200).json({
//       success: true,
//       data: attendance
//     });

//   } catch (error) {
//     console.error(
//       "Get class attendance error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to retrieve attendance"
//     });
//   }
// };

// export const getStudentAttendance = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const {
//       student_id
//     } = req.params;

//     const attendance =
//       await db.collection("attendance")
//         .find({
//           school_id: req.auth.school_id,
//           student_id: student_id
//         })
//         .sort({
//           date: -1
//         })
//         .toArray();

//     return res.status(200).json({
//       success: true,
//       data: attendance
//     });

//   } catch (error) {
//     console.error(
//       "Get student attendance error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to retrieve student attendance"
//     });
//   }
// };

// export const getMyAttendance = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const student_id =
//       req.auth.student_id;

//     const attendance =
//       await db.collection("attendance")
//         .find({
//           school_id: req.auth.school_id,
//           student_id
//         })
//         .sort({
//           date: -1
//         })
//         .toArray();

//     return res.status(200).json({
//       success: true,
//       data: attendance
//     });

//   } catch (error) {
//     console.error(
//       "Get my attendance error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to retrieve attendance"
//     });
//   }
// };

// export const getMyAttendanceSummary = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const student_id =
//       req.auth.student_id;

//     const records =
//       await db.collection("attendance")
//         .find({
//           school_id: req.auth.school_id,
//           student_id
//         })
//         .toArray();

//     const total = records.length;

//     const present = records.filter(
//       item => item.status === "present"
//     ).length;

//     const late = records.filter(
//       item => item.status === "late"
//     ).length;

//     const absent = records.filter(
//       item => item.status === "absent"
//     ).length;

//     const excused = records.filter(
//       item => item.status === "excused"
//     ).length;

//     const attendancePercentage =
//       total > 0
//         ? Number(
//             (
//               ((present + late) / total) *
//               100
//             ).toFixed(2)
//           )
//         : 0;

//     return res.status(200).json({
//       success: true,

//       data: {
//         total,
//         present,
//         late,
//         absent,
//         excused,
//         attendance_percentage:
//           attendancePercentage
//       }
//     });

//   } catch (error) {
//     console.error(
//       "Attendance summary error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to calculate attendance summary"
//     });
//   }
// };

// export const updateAttendance = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const {
//       attendance_id
//     } = req.params;

//     const {
//       status,
//       remarks
//     } = req.body;

//     const validStatuses = [
//       "present",
//       "absent",
//       "late",
//       "excused"
//     ];

//     if (!validStatuses.includes(status)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid attendance status"
//       });
//     }

//     const result =
//       await db.collection("attendance")
//         .updateOne(
//           {
//             attendance_id: attendance_id,
//             school_id: req.auth.school_id
//           },
//           {
//             $set: {
//               status,
//               remarks:
//                 remarks || "",
//               updated_at:
//                 new Date()
//             }
//           }
//         );

//     if (result.matchedCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Attendance record not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         "Attendance updated successfully"
//     });

//   } catch (error) {
//     console.error(
//       "Update attendance error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to update attendance"
//     });
//   }
// };

// export const deleteAttendance = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const {
//       attendance_id
//     } = req.params;

//     const result =
//       await db.collection("attendance")
//         .deleteOne({
//           attendance_id: attendance_id,
//           school_id: req.auth.school_id
//         });

//     if (result.deletedCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Attendance not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         "Attendance deleted successfully"
//     });

//   } catch (error) {
//     console.error(
//       "Delete attendance error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to delete attendance"
//     });
//   }
// };
