import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";



export const getTeacherStudents = async (user, filters = {}) => {
    const db = getDb();
    if (!user?.school_id) {
        throw new Error("School ID is missing");
    }

    if (!user?.user_id) {
        throw new Error("User ID is missing");
    }

    const schoolId = user.school_id;
    const teacherId = user.user_id;

    /*
     * First find the sections assigned to this teacher.
     *
     * IMPORTANT:
     * This assumes sections.teacher_id contains the teacher's
     * MongoDB _id.
     */
    const assignedSections = await db
        .collection("sections")
        .find({
            school_id: schoolId,
            teacher_id: teacherId,
            status: "active",
        })
        .project({
            _id: 1,
            class_id: 1,
        })
        .toArray();

    if (assignedSections.length === 0) {
        return {
            students: [],
            total: 0,
        };
    }

    const sectionIds = assignedSections.map(
        (section) => section._id
    );

    /*
     * Build student query.
     */
    const query = {
        school_id: schoolId,
        section_id: {
            $in: sectionIds,
        },
        status: "active",
    };

    /*
     * Search by:
     * - student ID
     * - first name
     * - last name
     * - email
     */
    if (filters.search?.trim()) {
        const search = filters.search.trim();

        query.$or = [
            {
                student_id: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                first_name: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                last_name: {
                    $regex: search,
                    $options: "i",
                },
            },
            {
                email: {
                    $regex: search,
                    $options: "i",
                },
            },
        ];
    }

    /*
     * Optional class filter.
     */
    if (filters.class_id) {
        if (!ObjectId.isValid(filters.class_id)) {
            throw new Error("Invalid class ID");
        }

        query.class_id = new ObjectId(filters.class_id);
    }

    /*
     * Optional section filter.
     */
    if (filters.section_id) {
        if (!ObjectId.isValid(filters.section_id)) {
            throw new Error("Invalid section ID");
        }

        query.section_id = new ObjectId(filters.section_id);
    }

    const [students, total] = await Promise.all([
        db
            .collection("students")
            .find(query)
            .project({
                student_id: 1,
                first_name: 1,
                last_name: 1,
                email: 1,
                phone: 1,
                gender: 1,
                date_of_birth: 1,
                class_id: 1,
                class_name: 1,
                section_id: 1,
                section_name: 1,
                roll_number: 1,
                guardian_name: 1,
                guardian_phone: 1,
                status: 1,
                registration_status: 1,
            })
            .sort({
                class_name: 1,
                section_name: 1,
                roll_number: 1,
                first_name: 1,
            })
            .toArray(),

        db.collection("students").countDocuments(query),
    ]);

    return {
        students,
        total,
    };
};