import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";


export const getTeacherAssignments = async (
    user,
    filters = {}
) => {
    const db = getDb();
    if (!user?.school_id) {
        throw new Error("School ID is missing");
    }

    if (!user?.user_id) {
        throw new Error("Teacher ID is missing");
    }

    const schoolId = user.school_id;
    const teacherId = user.user_id;

    const query = {
        school_id: schoolId,
        teacher_id: teacherId,
    };

    /*
    |--------------------------------------------------------------------------
    | Search
    |--------------------------------------------------------------------------
    */

    if (filters.search?.trim()) {
        const search = filters.search.trim();

        query.$or = [
            {
                title: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                subject: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                class_name: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                section_name: {
                    $regex: search,
                    $options: "i",
                },
            },
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Class Filter
    |--------------------------------------------------------------------------
    */

    if (filters.class_id) {
        if (!ObjectId.isValid(filters.class_id)) {
            throw new Error("Invalid class ID");
        }

        query.class_id = new ObjectId(
            filters.class_id
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Section Filter
    |--------------------------------------------------------------------------
    */

    if (filters.section_id) {
        if (!ObjectId.isValid(filters.section_id)) {
            throw new Error("Invalid section ID");
        }

        query.section_id = new ObjectId(
            filters.section_id
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Status Filter
    |--------------------------------------------------------------------------
    */

    if (filters.status) {
        query.status = filters.status;
    }

    /*
    |--------------------------------------------------------------------------
    | Get assignments
    |--------------------------------------------------------------------------
    */

    const assignments = await db
        .collection("assignments")
        .find(query)
        .sort({
            due_date: 1,
            created_at: -1,
        })
        .toArray();

    /*
    |--------------------------------------------------------------------------
    | Submission Statistics
    |--------------------------------------------------------------------------
    */

    const assignmentIds = assignments.map(
        (assignment) => assignment._id
    );

    if (assignmentIds.length === 0) {
        return [];
    }

    const submissionStats = await db
        .collection("assignment_submissions")
        .aggregate([
            {
                $match: {
                    school_id: schoolId,

                    assignment_id: {
                        $in: assignmentIds,
                    },
                },
            },

            {
                $group: {
                    _id: "$assignment_id",

                    total_submissions: {
                        $sum: 1,
                    },

                    submitted: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        "$status",
                                        [
                                            "submitted",
                                            "graded",
                                        ],
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },

                    graded: {
                        $sum: {
                            $cond: [
                                {
                                    $eq: [
                                        "$status",
                                        "graded",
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

    const statsMap = new Map(
        submissionStats.map((item) => [
            item._id.toString(),
            item,
        ])
    );

    /*
    |--------------------------------------------------------------------------
    | Attach statistics
    |--------------------------------------------------------------------------
    */

    return assignments.map((assignment) => {
        const stats = statsMap.get(
            assignment._id.toString()
        );

        return {
            ...assignment,

            total_submissions:
                stats?.total_submissions || 0,

            submitted:
                stats?.submitted || 0,

            graded:
                stats?.graded || 0,
        };
    });
};

export const createTeacherAssignment = async (user, data) => {
  const db = getDb();

  if (!user?.user_id) {
    throw new Error("Teacher ID is missing");
  }

  if (!user?.school_id) {
    throw new Error("School ID is missing");
  }

  const teacherId = user.user_id;
  const schoolId = user.school_id;

  // ---------------------------------------
  // 2. Extract request data
  // ---------------------------------------
  const {
    title,
    description = "",
    class_id,
    section_id,
    subject,
    due_date,
    total_marks,
    status = "draft",
  } = data;

  // ---------------------------------------
  // 3. Required field validation
  // ---------------------------------------
  if (!title?.trim()) {
    throw new Error("Assignment title is required");
  }

  if (!class_id) {
    throw new Error("Class is required");
  }

  if (!section_id) {
    throw new Error("Section is required");
  }

  if (!subject?.trim()) {
    throw new Error("Subject is required");
  }

  if (!due_date) {
    throw new Error("Due date is required");
  }

  if (
    total_marks === undefined ||
    total_marks === null ||
    Number(total_marks) <= 0
  ) {
    throw new Error("Total marks must be greater than 0");
  }

  if (!["draft", "published", "closed"].includes(status)) {
    throw new Error("Invalid assignment status");
  }

  // ---------------------------------------
  // 4. Validate ObjectIds
  // ---------------------------------------
  if (!ObjectId.isValid(class_id)) {
    throw new Error("Invalid class ID");
  }

  if (!ObjectId.isValid(section_id)) {
    throw new Error("Invalid section ID");
  }

  const classObjectId = new ObjectId(class_id);
  const sectionObjectId = new ObjectId(section_id);

  // ---------------------------------------
  // 5. Verify teacher owns this section
  // ---------------------------------------
  const section = await db.collection("sections").findOne({
    _id: sectionObjectId,
    school_id: schoolId,
    class_id: classObjectId,
    teacher_id: teacherId,
    status: "active",
  });

  if (!section) {
    throw new Error(
      "You are not assigned to this class/section"
    );
  }

  // ---------------------------------------
  // 6. Verify class belongs to teacher's school
  // ---------------------------------------
  const classData = await db.collection("classes").findOne({
    _id: classObjectId,
    school_id: schoolId,
    status: "active",
  });

  if (!classData) {
    throw new Error("Class not found");
  }

  // ---------------------------------------
  // 7. Create assignment
  // ---------------------------------------
  const now = new Date();

  const assignment = {
    school_id: schoolId,

    teacher_id: teacherId,

    title: title.trim(),

    description: description?.trim() || "",

    class_id: classObjectId,
    class_name: classData.name,

    section_id: sectionObjectId,
    section_name: section.name,

    subject: subject.trim(),

    due_date,

    total_marks: Number(total_marks),

    status,

    created_at: now,
    updated_at: now,
  };

  const result = await db
    .collection("assignments")
    .insertOne(assignment);

  return {
    _id: result.insertedId,
    ...assignment,
  };
};