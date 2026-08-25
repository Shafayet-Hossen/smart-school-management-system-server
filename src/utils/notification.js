import { getDb } from "../database/mongodb.js";

export const createNotification = async ({
  school_id,
  user_id,
  role,
  student_id = null,
  type,
  title,
  message,
  data = {}
}) => {
  const db = getDb();

  const notification = {
    school_id: school_id,

    user_id: user_id,

    role:   role,

    student_id:
      student_id,

    type,

    title,

    message,

    data,

    is_read: false,

    created_at: new Date()
  };

  const result = await db
    .collection("notifications")
    .insertOne(notification);

  return {
    ...notification,
    _id: result.insertedId
  };
};

export const getMyNotifications = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const notifications =
      await db
        .collection("notifications")
        .find({
          school_id: req.auth.school_id,

          user_id:
            req.auth.user_id,

          role: "parent"
        })
        .sort({
          created_at: -1
        })
        .limit(50)
        .toArray();

    const unreadCount =
      await db
        .collection("notifications")
        .countDocuments({
          school_id: req.auth.school_id,

          user_id:
            req.auth.user_id,

          role: "parent",

          is_read: false
        });

    return res.status(200).json({
      success: true,

      data: {
        notifications,
        unread_count: unreadCount
      }
    });

  } catch (error) {

    console.error(
      "Get parent notifications error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load notifications"
    });
  }
};