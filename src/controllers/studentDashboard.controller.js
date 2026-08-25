import { getDb } from "../database/mongodb.js";


export const getStudentProfile = async (req, res) => {
  try {
    const db = getDb();

    const student = await db.collection("students").findOne({
      school_id: req.auth.school_id,
      student_id: req.auth.student_id,
      status: "active"
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        student_id: student.student_id,
        student_name: student.student_name,
        class_id: student.class_id,
        roll: student.roll,
        email: student.email
      }
    });

  } catch (error) {
    console.error("Get student profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve student profile"
    });
  }
};

export const getStudentAssignments = async (req, res) => {
  try {
    const db = getDb();

    const student = await db.collection("students").findOne({
      school_id: req.auth.school_id,
      student_id: req.auth.student_id,
      status: "active"
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const assignments = await db.collection("assignments")
      .aggregate([
        {
          $match: {
            school_id: req.auth.school_id,
            class_id: student.class_id,
            status: {
              $in: ["published", "closed"]
            }
          }
        },

        {
          $lookup: {
            from: "assignment_submissions",

            let: {
              assignmentId: "$assignment_id"
            },

            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$assignment_id",
                          "$$assignmentId"
                        ]
                      },
                      {
                        $eq: [
                          "$student_id",
                          req.auth.student_id
                        ]
                      },
                      {
                        $eq: [
                          "$school_id",
                          req.auth.school_id
                        ]
                      }
                    ]
                  }
                }
              }
            ],

            as: "submission"
          }
        },

        {
          $lookup: {
            from: "subjects",

            let: {
              subject_id: "$subject_id"
            },

            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$subject_id",
                          "$$subject_id"
                        ]
                      },
                      {
                        $eq: [
                          "$school_id",
                          req.auth.school_id
                        ]
                      }
                    ]
                  }
                }
              },

              {
                $project: {
                  _id: 0,
                  name: 1,
                  code: 1
                }
              }
            ],

            as: "subject"
          }
        },

        {
          $unwind: {
            path: "$subject",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $project: {
            _id: 0,

            assignment_id: 1,
            assignment_title: 1,
            description: 1,

            subject_id: 1,

            subject_name: "$subject.subject_name",

            total_marks: 1,
            due_date: 1,
            status: 1,

            submission: {
              $arrayElemAt: [
                "$submission",
                0
              ]
            }
          }
        },

        {
          $sort: {
            due_date: 1
          }
        }
      ])
      .toArray();

    return res.status(200).json({
      success: true,
      data: assignments
    });

  } catch (error) {
    console.error(
      "Get student assignments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assignments"
    });
  }
};

export const getStudentAssignmentById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const student = await db.collection("students").findOne({
      school_id: req.auth.school_id,
      student_id: req.auth.student_id,
      status: "active"
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const assignment =
      await db.collection("assignments").findOne({
        assignment_id: assignment_id,
        school_id: req.auth.school_id,
        class_id: student.class_id,
        status: {
          $in: ["published", "closed"]
        }
      });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    const submission =
      await db.collection(
        "assignment_submissions"
      ).findOne({
        school_id: req.auth.school_id,
        assignment_id: assignment_id,
        student_id: req.auth.student_id
      });

    return res.status(200).json({
      success: true,
      data: {
        assignment,
        submission
      }
    });

  } catch (error) {
    console.error(
      "Get student assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assignment"
    });
  }
};


export const getStudentResults = async (req, res) => {
  try {
    const db = getDb();

    const student = await db.collection("students").findOne({
      school_id: req.auth.school_id,
      student_id: req.auth.student_id,
      status: "active"
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const results =
      await db.collection("exam_results")
        .aggregate([
          {
            $match: {
              school_id: req.auth.school_id,
              student_id: req.auth.student_id
            }
          },

          {
            $lookup: {
              from: "subjects",

              let: {
                subject_id: "$subject_id"
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$subject_id",
                            "$$subject_id"
                          ]
                        },
                        {
                          $eq: [
                            "$school_id",
                            req.auth.school_id
                          ]
                        }
                      ]
                    }
                  }
                }
              ],

              as: "subject"
            }
          },

          {
            $unwind: {
              path: "$subject",
              preserveNullAndEmptyArrays: true
            }
          },

          {
            $lookup: {
              from: "exams",

              let: {
                examId: "$exam_id"
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$exam_id",
                            "$$exam_id"
                          ]
                        },
                        {
                          $eq: [
                            "$school_id",
                            req.auth.school_id
                          ]
                        }
                      ]
                    }
                  }
                }
              ],

              as: "exam"
            }
          },

          {
            $unwind: {
              path: "$exam",
              preserveNullAndEmptyArrays: true
            }
          },

          {
            $project: {
              _id: 0,

              result_id: 1,
              exam_id: 1,
              subject_id: 1,

              subject_name:
                "$subject.subject_name",

              exam_name:
                "$exam.exam_name",

              total_marks: 1,
              marks_obtained: 1,
              grade: 1,
              grade_point: 1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: results
    });

  } catch (error) {
    console.error(
      "Get student results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve results"
    });
  }
};

export const getStudentDashboard = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const school_id = req.auth.school_id;
    // const student_id = req.auth.student_id;
    const email = req.auth.email;
    // console.log("student Dashboard",req);
    const student =
      await db.collection("students").findOne({
        school_id,
        // student_id,
        email,
        status: "active"
      });
      console.log("student",student);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }
    const student_id = student.student_id;

    // -----------------------------------------
    // Assignment statistics
    // -----------------------------------------

    const totalAssignments =
      await db.collection("assignments").countDocuments({
        school_id,
        class_id: student.class_id,
        status: {
          $in: ["published", "closed"]
        }
      });

    const submittedAssignments =
      await db.collection(
        "assignment_submissions"
      ).countDocuments({
        school_id,
        student_id
      });

    const gradedAssignments =
      await db.collection(
        "assignment_submissions"
      ).countDocuments({
        school_id,
        student_id,
        status: "graded"
      });

    // -----------------------------------------
    // Pending assignments
    // -----------------------------------------

    const pendingAssignments =
      Math.max(
        totalAssignments -
        submittedAssignments,
        0
      );

    // -----------------------------------------
    // Upcoming assignments
    // -----------------------------------------

    const upcomingAssignments =
      await db.collection("assignments")
        .find({
          school_id,
          class_id: student.class_id,
          status: "published",
          due_date: {
            $gte: new Date()
          }
        })
        .sort({
          due_date: 1
        })
        .limit(5)
        .toArray();

    // -----------------------------------------
    // Recent results
    // -----------------------------------------

    const recentResults =
      await db.collection("exam_results")
        .find({
          school_id,
          student_id
        })
        .sort({
          created_at: -1
        })
        .limit(5)
        .toArray();

    return res.status(200).json({
      success: true,

      data: {
        student: {
          student_id:
            student.student_id,

          student_name:
            student.student_name,

          class_id:
            student.class_id,

          student_roll:
            student.student_roll
        },

        assignments: {
          total:
            totalAssignments,

          submitted:
            submittedAssignments,

          graded:
            gradedAssignments,

          pending:
            pendingAssignments
        },

        upcoming_assignments:
          upcomingAssignments,

        recent_results:
          recentResults
      }
    });

  } catch (error) {
    console.error(
      "Student dashboard error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load student dashboard"
    });
  }
};

