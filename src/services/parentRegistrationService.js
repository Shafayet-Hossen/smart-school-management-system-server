import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


export const parentRegistrationService = async ({
    firebaseUser,
    data,
}) => {
    console.log("ParentRegistrationService", data);

    const db = getDb();


    /*
    |--------------------------------------------------------------------------
    | Firebase Identity
    |--------------------------------------------------------------------------
    */

    const firebaseUid =
        firebaseUser.uid;

    const firebaseEmail =
        firebaseUser.email;


    /*
    |--------------------------------------------------------------------------
    | Make sure email is verified
    |--------------------------------------------------------------------------
    */

    if (
        firebaseUser.email_verified !== true
    ) {

        const error =
            new Error(
                "Email address must be verified before registration."
            );

        error.code =
            "EMAIL_NOT_VERIFIED";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Extract frontend data
    |--------------------------------------------------------------------------
    */

    const {
        first_name,
        last_name,
        phone,
        date_of_birth,
        gender,
        school_id,
        student_id,
        // roll_number,
        // role,
        class_code,
        class_name,
        section_id,

    } = data;


    /*
    |--------------------------------------------------------------------------
    | Basic validation
    |--------------------------------------------------------------------------
    */

    if (!first_name?.trim()) {

        throw new Error(
            "First name is required."
        );

    }


    if (!last_name?.trim()) {

        throw new Error(
            "Last name is required."
        );

    }


    if (!school_id) {

        const error =
            new Error(
                "School is required."
            );

        error.code =
            "SCHOOL_NOT_FOUND";

        throw error;

    }


    if (!student_id) {

        const error =
            new Error(
                "Student is required."
            );

        error.code =
            "STUDENT_NOT_FOUND";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Convert IDs
    |--------------------------------------------------------------------------
    */

    let schoolId;
    let studentId;
    let classCode;
    let sectionObjectId = null;


    try {

        schoolId = school_id;


        studentId = student_id;

        classCode = class_code;

        if (section_id) {

            sectionObjectId =
                new ObjectId(section_id);

        }

    } catch {

        throw new Error(
            "Invalid registration ID."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Check existing Firebase user
    |--------------------------------------------------------------------------
    */

    const existingUser =
        await db.collection("users").findOne({
            firebase_uid: firebaseUid,
        });


    if (existingUser) {

        const error =
            new Error(
                "A parent account already exists for this Firebase account."
            );

        error.code =
            "PARENT_ALREADY_EXISTS";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Check school
    |--------------------------------------------------------------------------
    */

    const school =
        await db.collection("schools").findOne({
            school_id: schoolId,
        });


    if (!school) {

        const error =
            new Error(
                "Selected school was not found."
            );

        error.code =
            "SCHOOL_NOT_FOUND";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Check student
    |--------------------------------------------------------------------------
    */

    const student =
        await db.collection("students").findOne({
            student_id: studentId,

            school_id: schoolId,
        });


    if (!student) {

        const error =
            new Error(
                "Selected student was not found in this school."
            );

        error.code =
            "STUDENT_NOT_FOUND";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Check existing parent request
    |--------------------------------------------------------------------------
    */

    const existingRequest =
        await db.collection(
            "parent_school_requests"
        ).findOne({

            firebase_uid:
                firebaseUid,

            school_id:
                schoolId,

            student_id:
                studentId,

            status: "pending",

        });


    if (existingRequest) {

        const error =
            new Error(
                "A connection request already exists."
            );

        error.code =
            "REQUEST_ALREADY_EXISTS";

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Create Parent User
    |--------------------------------------------------------------------------
    */

    const now =
        new Date();

    const userCount = await db
        .collection("users")
        .countDocuments();
    const user_id =
        `USER-${String(userCount + 1).padStart(4, "0")}`;

    const parentUser = {
        user_id: user_id,

        firebase_uid:
            firebaseUid,

        email:
            firebaseEmail,

        role:
            "parent",

        first_name:
            first_name.trim(),

        last_name:
            last_name.trim(),

        phone:
            phone?.trim() || null,


        school_id:
            schoolId,

        status:
            "pending",

        email_verified:
            true,

        created_at:
            now,

        updated_at:
            now,

    };

    await db.collection("users")
        .insertOne(parentUser);



    // Create parent document
    const parentCount = await db
        .collection("parents")
        .countDocuments();
    const parent_id =
        `PARENT-${String(parentCount + 1).padStart(4, "0")}`;

    const parentDOC = {
        parent_id: parent_id,

        user_id: user_id,

        firebase_uid:
            firebaseUid,

        email:
            firebaseEmail,

        role:
            "parent",

        first_name:
            first_name.trim(),

        last_name:
            last_name.trim(),

        phone:
            phone?.trim() || null,


        school_id:
            schoolId,

        student_id:
            studentId,

        class_code:
            classCode,

        section_id:
            sectionObjectId,

        status:
            "pending",

        email_verified:
            true,

        created_at:
            now,

        updated_at:
            now,

    };

    await db.collection("parents")
        .insertOne(parentDOC);
    /*
    |--------------------------------------------------------------------------
    | Create Parent-School Connection Request
    |--------------------------------------------------------------------------
    */

    const parentRequestCount = await db
        .collection("parent_school_requests")
        .countDocuments();
    const parent_request_id =
        `PARENT_REQ-${String(parentRequestCount + 1).padStart(4, "0")}`;

    const parentRequest = {
        user_id: user_id,

        parent_request_id:
            parent_request_id,

        firebase_uid:
            firebaseUid,

        school_id:
            schoolId,

        student_id:
            studentId,

        class_code:
            classCode,

        section_id:
            sectionObjectId,


        request_type:
            "parent_school_connection",


        status:
            "pending",

        reviewed_by:
            null,

        reviewed_at:
            null,

        rejection_reason:
            null,


        created_at:
            now,

        updated_at:
            now,

    };

    await db.collection(
        "parent_school_requests"
    ).insertOne(
        parentRequest
    );


    /*
    |--------------------------------------------------------------------------
    | Return result
    |--------------------------------------------------------------------------
    */

    return {

        parent_request_id:
            parent_request_id,

        user_id:
            user_id,

        school_id:
            school_id,

        student_id:
            student_id,

        status:
            "pending",

    };

};


