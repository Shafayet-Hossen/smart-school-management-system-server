import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


export const studentRegistrationService = async ({
    registrationData,
    firebaseUser,
}) => {

    const db = getDb();


    /*
    |--------------------------------------------------------------------------
    | Firebase Information
    |--------------------------------------------------------------------------
    */

    const firebaseUid =
        firebaseUser.uid;

    const email =
        firebaseUser.email?.toLowerCase().trim();


    if (!firebaseUid) {

        const error = new Error(
            "Firebase UID is missing."
        );

        error.statusCode = 401;

        throw error;

    }


    if (!email) {

        const error = new Error(
            "Firebase email is missing."
        );

        error.statusCode = 400;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Required Fields
    |--------------------------------------------------------------------------
    */

    const {
        first_name,
        last_name,
        phone,
        roll_number,

        school_id,

        class_code,
        class_name,

        section_id,
        section_name,
        gender,

    } = registrationData;


    if (!first_name?.trim()) {

        const error = new Error(
            "First name is required."
        );

        error.statusCode = 400;

        throw error;

    }


    if (!school_id) {

        const error = new Error(
            "School is required."
        );

        error.statusCode = 400;

        throw error;

    }


    if (!class_code) {

        const error = new Error(
            "Class is required."
        );

        error.statusCode = 400;

        throw error;

    }


    if (!section_id) {

        const error = new Error(
            "Section is required."
        );

        error.statusCode = 400;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Validate ObjectIds
    |--------------------------------------------------------------------------
    */

    // if (!ObjectId.isValid(school_id)) {

    //     const error = new Error(
    //         "Invalid school ID."
    //     );

    //     error.statusCode = 400;

    //     throw error;

    // }


    // if (!ObjectId.isValid(class_id)) {

    //     const error = new Error(
    //         "Invalid class ID."
    //     );

    //     error.statusCode = 400;

    //     throw error;

    // }


    if (!ObjectId.isValid(section_id)) {

        const error = new Error(
            "Invalid section ID."
        );

        error.statusCode = 400;

        throw error;

    }


    // const schoolObjectId =
    //     new ObjectId(school_id);

    // const classObjectId =
    //     new ObjectId(class_id);

    const sectionObjectId =
        new ObjectId(section_id);


    /*
    |--------------------------------------------------------------------------
    | Collections
    |--------------------------------------------------------------------------
    */

    const schools =
        db.collection("schools");

    const classes =
        db.collection("classes");

    const sections =
        db.collection("sections");

    const users =
        db.collection("users");

    const studentRequests =
        db.collection("student_requests");

    const students =
        db.collection("students");


    /*
    |--------------------------------------------------------------------------
    | Validate School
    |--------------------------------------------------------------------------
    */

    const school =
        await schools.findOne({

            school_id: school_id,

        });


    if (!school) {

        const error = new Error(
            "Selected school was not found."
        );

        error.statusCode = 404;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Validate Class
    |--------------------------------------------------------------------------
    |
    | Class must belong to selected school.
    |
    */

    const selectedClass =
        await classes.findOne({

            class_code: class_code,

            school_id:
                school_id,

        });


    if (!selectedClass) {

        const error = new Error(
            "Selected class does not belong to this school."
        );

        error.statusCode = 400;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Validate Section
    |--------------------------------------------------------------------------
    |
    | Section must belong to selected class.
    |
    */

    const selectedSection =
        await sections.findOne({

            _id: sectionObjectId,

        });


    if (!selectedSection) {

        const error = new Error(
            "Selected section does not belong to this class."
        );

        error.statusCode = 400;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Check Existing Firebase User
    |--------------------------------------------------------------------------
    */

    const existingUser =
        await users.findOne({

            firebase_uid:
                firebaseUid,

        });


    if (existingUser) {

        /*
        |--------------------------------------------------------------------------
        | Already Registered
        |--------------------------------------------------------------------------
        */

        const error = new Error(
            "A user account is already registered with this Firebase account."
        );

        error.statusCode = 409;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Check Existing Email
    |--------------------------------------------------------------------------
    */

    const existingEmail =
        await users.findOne({

            email,

        });


    if (existingEmail) {

        const error = new Error(
            "A user account already exists with this email address."
        );

        error.statusCode = 409;

        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Create User
    |--------------------------------------------------------------------------
    */
    const userCount = await db
        .collection("users")
        .countDocuments();
    const user_id =
        `USER-${String(userCount + 1).padStart(4, "0")}`;

    const userDocument = {
        user_id: user_id,

        firebase_uid:
            firebaseUid,

        email,

        role:
            "student",

        first_name:
            first_name.trim(),

        last_name:
            last_name?.trim() || "",

        phone:
            phone?.trim() || "",

        school_id:
            school_id,

        gender: gender,

        status:
            "pending",

        email_verified:
            true,

        created_at:
            new Date(),

        updated_at:
            new Date(),

    };


    await users.insertOne(
        userDocument
    );



    const studentRequestCount = await db
        .collection("student_requests")
        .countDocuments();
    const student_request_id =
        `STUDENTREQ-${String(studentRequestCount + 1).padStart(4, "0")}`;

    const studentRequest = {
        student_request_id: student_request_id,

        user_id:
            user_id,

        firebase_uid:
            firebaseUid,

        roll_number: roll_number,

        email,

        role:
            "student",


        /*
        | School
        */

        school_id:
            school_id,

        school_name:
            school.school_name ||
            school.name ||
            "",


        /*
        | Class
        */

        class_code:
            class_code,

        class_name:
            selectedClass.class_name ||
            selectedClass.name ||
            class_name ||
            "",


        /*
        | Section
        */

        section_id:
            sectionObjectId,

        section_name:
            selectedSection.section_name ||
            selectedSection.name ||
            section_name ||
            "",


        /*
        | Request Status
        */

        status:
            "pending",

        requested_at:
            new Date(),

        reviewed_at:
            null,

        reviewed_by:
            null,

    };

    await studentRequests.insertOne(
        studentRequest
    );



    const studentCount = await db
        .collection("students")
        .countDocuments();
    const student_id =
        `STUDENT-${String(studentCount + 1).padStart(4, "0")}`;

    const student = {
        student_id: student_id,

        first_name:
            first_name.trim(),

        last_name:
            last_name?.trim() || "",

        user_id:
            user_id,

        firebase_uid:
            firebaseUid,

        roll_number:roll_number,

        email,

        role:
            "student",

        school_id:
            school_id,

        school_name:
            school.school_name ||
            school.name ||
            "",

        class_code:
            class_code,

        class_name:
            selectedClass.class_name ||
            selectedClass.name ||
            class_name ||
            "",

        section_id:
            sectionObjectId,

        section_name:
            selectedSection.section_name ||
            selectedSection.name ||
            section_name ||
            "",

        status:
            "pending",

        requested_at:
            new Date(),

        reviewed_at:
            null,

        reviewed_by:
            null,

    };

    await students.insertOne(
        student
    );

    /*
    |--------------------------------------------------------------------------
    | Return
    |--------------------------------------------------------------------------
    */

    return {
        student_id: student_id,

        student_request_id: student_request_id,

        user_id:
            user_id,

        status:
            "pending",

    };

};