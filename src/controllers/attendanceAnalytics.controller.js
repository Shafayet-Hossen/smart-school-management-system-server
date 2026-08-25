import { getDb } from "../database/mongodb.js";


export const getTodayAttendanceSummary = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const today = new Date()
      .toISOString()
      .split("T")[0];

    const result =
      await db.collection("attendance")
        .aggregate([
          {
            $match: {
              school_id: req.auth.school_id,
              date: today
            }
          },

          {
            $group: {
              _id: "$status",
              count: {
                $sum: 1
              }
            }
          }
        ])
        .toArray();

    const summary = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: 0
    };

    result.forEach((item) => {
      summary[item._id] = item.count;
      summary.total += item.count;
    });

    summary.attendance_percentage =
      summary.total > 0
        ? Number(
            (
              ((summary.present +
                summary.late) /
                summary.total) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({
      success: true,
      data: summary
    });

  } catch (error) {
    console.error(
      "Today's attendance summary error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load attendance summary"
    });
  }
};

export const getClassAttendanceAnalytics = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const {
      start_date,
      end_date
    } = req.query;

    const match = {
      school_id: req.auth.school_id
    };

    if (start_date || end_date) {
      match.date = {};

      if (start_date) {
        match.date.$gte = start_date;
      }

      if (end_date) {
        match.date.$lte = end_date;
      }
    }

    const analytics =
      await db.collection("attendance")
        .aggregate([
          {
            $match: match
          },

          {
            $group: {
              _id: "$class_id",

              total: {
                $sum: 1
              },

              present: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "present"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              late: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "late"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              absent: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "absent"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              excused: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "excused"
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          },

          {
            $addFields: {
              attendance_percentage: {
                $cond: [
                  {
                    $gt: [
                      "$total",
                      0
                    ]
                  },
                  {
                    $multiply: [
                      {
                        $divide: [
                          {
                            $add: [
                              "$present",
                              "$late"
                            ]
                          },
                          "$total"
                        ]
                      },
                      100
                    ]
                  },
                  0
                ]
              }
            }
          },

          {
            $sort: {
              attendance_percentage: 1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: analytics
    });

  } catch (error) {
    console.error(
      "Class attendance analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to calculate class attendance"
    });
  }
};

export const getLowAttendanceStudents = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const threshold = Number(
      req.query.threshold || 75
    );

    const students =
      await db.collection("attendance")
        .aggregate([
          {
            $match: {
              school_id: req.auth.school_id
            }
          },

          {
            $group: {
              _id: "$student_id",

              total: {
                $sum: 1
              },

              attended: {
                $sum: {
                  $cond: [
                    {
                      $in: [
                        "$status",
                        [
                          "present",
                          "late"
                        ]
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          },

          {
            $addFields: {
              attendance_percentage: {
                $multiply: [
                  {
                    $divide: [
                      "$attended",
                      "$total"
                    ]
                  },
                  100
                ]
              }
            }
          },

          {
            $match: {
              attendance_percentage: {
                $lt: threshold
              }
            }
          },

          {
            $lookup: {
              from: "students",

              let: {
                studentId: "$_id"
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$student_id",
                            "$$studentId"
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
                    student_name: 1,
                    student_id: 1,
                    class_id: 1
                  }
                }
              ],

              as: "student"
            }
          },

          {
            $unwind: {
              path: "$student",
              preserveNullAndEmptyArrays: false
            }
          },

          {
            $project: {
              _id: 0,

              student_id:
                "$student.student_id",

              student_name:
                "$student.student_name",

              class_id:
                "$student.class_id",

              total: 1,

              attended: 1,

              attendance_percentage: 1
            }
          },

          {
            $sort: {
              attendance_percentage: 1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,

      threshold,

      data: students
    });

  } catch (error) {
    console.error(
      "Low attendance analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to find low attendance students"
    });
  }
};

export const getDailyAttendanceAnalytics = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const {
      start_date,
      end_date
    } = req.query;

    const match = {
      school_id: req.auth.school_id
    };

    if (start_date || end_date) {
      match.date = {};

      if (start_date) {
        match.date.$gte = start_date;
      }

      if (end_date) {
        match.date.$lte = end_date;
      }
    }

    const analytics =
      await db.collection("attendance")
        .aggregate([
          {
            $match: match
          },

          {
            $group: {
              _id: "$date",

              total: {
                $sum: 1
              },

              present: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "present"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              absent: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "absent"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              late: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "late"
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          },

          {
            $addFields: {
              attendance_percentage: {
                $multiply: [
                  {
                    $divide: [
                      {
                        $add: [
                          "$present",
                          "$late"
                        ]
                      },
                      "$total"
                    ]
                  },
                  100
                ]
              }
            }
          },

          {
            $sort: {
              _id: 1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: analytics
    });

  } catch (error) {
    console.error(
      "Daily attendance analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to calculate daily attendance"
    });
  }
};

export const getSubjectAttendanceAnalytics = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const analytics =
      await db.collection("attendance")
        .aggregate([
          {
            $match: {
              school_id: req.auth.school_id,
              subject_id: {
                $ne: null
              }
            }
          },

          {
            $group: {
              _id: "$subject_id",

              total: {
                $sum: 1
              },

              present: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "present"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              absent: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "absent"
                      ]
                    },
                    1,
                    0
                  ]
                }
              },

              late: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        "$status",
                        "late"
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          },

          {
            $addFields: {
              attendance_percentage: {
                $multiply: [
                  {
                    $divide: [
                      {
                        $add: [
                          "$present",
                          "$late"
                        ]
                      },
                      "$total"
                    ]
                  },
                  100
                ]
              }
            }
          },

          {
            $lookup: {
              from: "subjects",

              let: {
                subjectId: "$_id"
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$subject_id",
                            "$$subjectId"
                            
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
            $unwind: "$subject"
          },

          {
            $project: {
              _id: 0,

              subject_id: "$_id",

              subject_name:
                "$subject.subject_name",

              total: 1,
              present: 1,
              absent: 1,
              late: 1,
              attendance_percentage: 1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: analytics
    });

  } catch (error) {
    console.error(
      "Subject attendance analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to calculate subject attendance"
    });
  }
};