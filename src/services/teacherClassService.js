import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";



export const getTeacherClasses = async (user) => {
    const db = getDb();
    if (!user?.school_id) {
        throw new Error("School ID is missing");
    }

    if (!user?.user_id) {
        throw new Error("User ID is missing");
    }

    const schoolId = user.school_id;
    const teacherId = user.user_id;

    const classes = await db
        .collection("classes")
        .aggregate([
            {
                $match: {
                    school_id: schoolId,
                    status: "active",
                },
            },

            {
                $lookup: {
                    from: "sections",
                    let: {
                        classId: "$_id",
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: ["$class_id", "$$classId"],
                                        },
                                        {
                                            $eq: ["$school_id", schoolId],
                                        },
                                        {
                                            $eq: ["$status", "active"],
                                        },
                                        {
                                            $eq: ["$teacher_id", teacherId],
                                        },
                                    ],
                                },
                            },
                        },

                        {
                            $lookup: {
                                from: "students",
                                let: {
                                    sectionId: "$_id",
                                },
                                pipeline: [
                                    {
                                        $match: {
                                            $expr: {
                                                $and: [
                                                    {
                                                        $eq: ["$section_id", "$$sectionId"],
                                                    },
                                                    {
                                                        $eq: ["$school_id", schoolId],
                                                    },
                                                    {
                                                        $eq: ["$status", "active"],
                                                    },
                                                ],
                                            },
                                        },
                                    },
                                    {
                                        $count: "total",
                                    },
                                ],
                                as: "studentCount",
                            },
                        },

                        {
                            $addFields: {
                                student_count: {
                                    $ifNull: [
                                        {
                                            $arrayElemAt: ["$studentCount.total", 0],
                                        },
                                        0,
                                    ],
                                },
                            },
                        },

                        {
                            $project: {
                                _id: 1,
                                name: 1,
                                description: 1,
                                status: 1,
                                student_count: 1,
                            },
                        },
                    ],
                    as: "sections",
                },
            },

            {
                $match: {
                    "sections.0": {
                        $exists: true,
                    },
                },
            },

            {
                $project: {
                    _id: 1,
                    name: 1,
                    description: 1,
                    sections: 1,
                },
            },

            {
                $sort: {
                    name: 1,
                },
            },
        ])
        .toArray();

    return classes;
};

