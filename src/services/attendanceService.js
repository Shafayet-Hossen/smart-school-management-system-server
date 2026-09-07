import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";


export const getAttendance = async (user, filters = {}) => {
  const db = getDb();

  const query = {
    school_id: user.school_id,
  };

  /**
   * Date filter
   *
   * Expected:
   * YYYY-MM-DD
   */
  if (filters.date?.trim()) {
    query.date = filters.date.trim();
  }

  /**
   * Class filter
   */
  if (filters.class_id?.trim()) {
    if (!ObjectId.isValid(filters.class_id)) {
      const error = new Error("Invalid class ID.");
      error.statusCode = 400;
      throw error;
    }

    query.class_id = new ObjectId(
      filters.class_id
    );
  }

  /**
   * Section filter
   */
  if (filters.section_id?.trim()) {
    if (!ObjectId.isValid(filters.section_id)) {
      const error = new Error(
        "Invalid section ID."
      );
      error.statusCode = 400;
      throw error;
    }

    query.section_id = new ObjectId(
      filters.section_id
    );
  }

  const attendance = await db
    .collection("attendance")
    .find(query)
    .sort({
      created_at: -1,
    })
    .toArray();

  return attendance;
};


export const getAttendanceSummary = async (
  user,
  filters = {}
) => {
  const db = getDb();

  const query = {
    school_id: user.school_id,
  };

  if (filters.date?.trim()) {
    query.date = filters.date.trim();
  }

  if (filters.class_id?.trim()) {
    if (!ObjectId.isValid(filters.class_id)) {
      const error = new Error(
        "Invalid class ID."
      );
      error.statusCode = 400;
      throw error;
    }

    query.class_id = new ObjectId(
      filters.class_id
    );
  }

  if (filters.section_id?.trim()) {
    if (!ObjectId.isValid(filters.section_id)) {
      const error = new Error(
        "Invalid section ID."
      );
      error.statusCode = 400;
      throw error;
    }

    query.section_id = new ObjectId(
      filters.section_id
    );
  }

  const result = await db
    .collection("attendance")
    .aggregate([
      {
        $match: query,
      },

      {
        $group: {
          _id: null,

          total: {
            $sum: 1,
          },

          present: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "present",
                  ],
                },
                1,
                0,
              ],
            },
          },

          absent: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "absent",
                  ],
                },
                1,
                0,
              ],
            },
          },

          late: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "late",
                  ],
                },
                1,
                0,
              ],
            },
          },

          leave: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "leave",
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ])
    .toArray();

  if (result.length === 0) {
    return {
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
    };
  }

  return result[0];
};