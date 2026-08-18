import { getDB } from "../config/db.js";
import { tenantFilter } from "../database/tenant-query.js";

export const getStudents = async (
  req,
  res
) => {
  try {
    const db = getDB();

    const filter = tenantFilter(req);

    const students =
      await db.collection("students")
        .find(filter)
        .toArray();

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    console.error(
      "Get students error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch students",
    });
  }
};