import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";

export const createSection = async (user, classId, data) => {
    const db = getDb();

    // -----------------------------------------
    // Validate Class ID
    // -----------------------------------------
    if (!classId || !ObjectId.isValid(classId)) {
        const error = new Error("Invalid class ID.");
        error.statusCode = 400;
        throw error;
    }

    // -----------------------------------------
    // Validate Section Name
    // -----------------------------------------
    if (!data.name?.trim()) {
        const error = new Error("Section name is required.");
        error.statusCode = 400;
        throw error;
    }

    const classObjectId = new ObjectId(classId);
    const sectionName = data.name.trim();

    // -----------------------------------------
    // Verify Class belongs to School
    // -----------------------------------------
    const classData = await db.collection("classes").findOne({
        _id: classObjectId,
        school_id: user.school_id,
    });

    if (!classData) {
        const error = new Error(
            "The selected class does not belong to your school."
        );

        error.statusCode = 403;
        throw error;
    }

    // -----------------------------------------
    // Check Duplicate Section
    // -----------------------------------------
    const existingSection = await db.collection("sections").findOne({
        school_id: user.school_id,
        class_code: classData.class_code,
        name: sectionName,
    });
console.log("existingSection:", existingSection);
    if (existingSection) {
        const error = new Error(
            "A section with this name already exists in this class."
        );

        error.statusCode = 409;
        throw error;
    }

    // -----------------------------------------
    // Create Section
    // -----------------------------------------
    const section = {
        school_id: user.school_id,

        class_code: classData.class_code,

        class_name: classData.name,

        name: sectionName,

        description: data.description?.trim() || "",

        status: data.status || "active",

        created_at: new Date(),

        updated_at: new Date(),
    };

    // -----------------------------------------
    // Insert Section
    // -----------------------------------------
    const result = await db.collection("sections").insertOne(section);

    return {
        _id: result.insertedId,
        ...section,
    };
};

export const getSectionsByClass = async (user, class_code) => {
    const db = getDb();

    if (!class_code) {
        const error = new Error("Invalid class code.");
        error.statusCode = 400;
        throw error;
    }

    // -----------------------------------------
    // Verify Class exists
    // -----------------------------------------
    const classData = await db.collection("classes").findOne({
        class_code: class_code,
        school_id: user.school_id,
    });

    if (!classData) {
        const error = new Error(
            "The selected class does not belong to your school."
        );
        error.statusCode = 403;
        throw error;
    }

    const sections = await db
        .collection("sections")
        .find({
            school_id: user.school_id,
            class_code: classData.class_code,
        })
        .sort({ name: 1 })
        .toArray();

    return sections;
};
//         throw error;
//     }

//     const classObjectId = new ObjectId(classId);

//     // Verify that the class belongs to the authenticated school
//     const classData = await db.collection("classes").findOne({
//         _id: classObjectId,
//         school_id: user.school_id,
//     });

//     if (!classData) {
//         const error = new Error(
//             "The selected class does not belong to your school."
//         );
//         error.statusCode = 403;
//         throw error;
//     }

//     const sections = await db
//         .collection("sections")
//         .find({
//             school_id: user.school_id,
//             class_code: classData.class_code,
//         })
//         .sort({ name: 1 })
//         .toArray();

//     return sections;
// };