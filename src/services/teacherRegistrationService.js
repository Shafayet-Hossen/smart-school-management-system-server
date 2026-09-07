import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";

export const teacherRegistrationService =
    async ({
        firebase_user,
        registrationData,
    }) => {

        const db = getDb();

        /*
        |--------------------------------------------------------------------------
        | Firebase identity
        |--------------------------------------------------------------------------
        */

        const firebase_uid =
            firebase_user.uid;

        const email =
            firebase_user.email
                ?.trim()
                .toLowerCase();

        /*
        |--------------------------------------------------------------------------
        | Validate role
        |--------------------------------------------------------------------------
        */

        if (
            registrationData.role !==
            "teacher"
        ) {
            const error = new Error(
                "Invalid registration role."
            );

            error.code =
                "INVALID_ROLE";

            throw error;
        }

        /*
        |--------------------------------------------------------------------------
        | Validate required fields
        |--------------------------------------------------------------------------
        */

        if (
            !registrationData.first_name ||
            !registrationData.last_name
        ) {
            const error = new Error(
                "First name and last name are required."
            );

            error.code =
                "INVALID_DATA";

            throw error;
        }

        if (
            !registrationData.school_id
        ) {
            const error = new Error(
                "School selection is required."
            );

            error.code =
                "INVALID_DATA";

            throw error;
        }


        const school_id = registrationData.school_id

        /*
        |--------------------------------------------------------------------------
        | Check school
        |--------------------------------------------------------------------------
        */

        const school =
            await db
                .collection("schools")
                .findOne({
                    school_id: school_id,
                });

        if (!school) {

            const error = new Error(
                "Selected school was not found."
            );

            error.code =
                "SCHOOL_NOT_FOUND";

            throw error;
        }

        /*
        |--------------------------------------------------------------------------
        | Check existing Firebase user
        |--------------------------------------------------------------------------
        */

        const existingUser =
            await db
                .collection("users")
                .findOne({
                    firebase_uid:
                        firebase_uid,
                });

        if (existingUser) {

            const error = new Error(
                "A user account already exists for this Firebase account."
            );

            error.code =
                "USER_ALREADY_EXISTS";

            throw error;
        }

        /*
        |--------------------------------------------------------------------------
        | Check existing email
        |--------------------------------------------------------------------------
        */

        if (email) {

            const existingEmailUser =
                await db
                    .collection("users")
                    .findOne({
                        email,
                    });

            if (existingEmailUser) {

                const error =
                    new Error(
                        "A user account already exists with this email address."
                    );

                error.code =
                    "EMAIL_ALREADY_EXISTS";

                throw error;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Check duplicate teacher registration
        |--------------------------------------------------------------------------
        */

        const existingTeacher =
            await db
                .collection("teachers")
                .findOne({
                    firebase_uid:
                        firebase_uid,
                });

        if (existingTeacher) {

            const error =
                new Error(
                    "Teacher registration has already been completed."
                );

            error.code =
                "REGISTRATION_ALREADY_COMPLETED";

            throw error;
        }



        const existingEmail =
            await db
                .collection("teachers")
                .findOne({
                    email: email,
                    school_id: school_id,
                });

        if (existingEmail) {

            const userCount = await db
                .collection("users")
                .countDocuments();
            const user_id =
                `USER-${String(userCount + 1).padStart(4, "0")}`;

            const joinRequestCount = await db
                .collection("school_join_requests")
                .countDocuments();

            const join_request_id =
                `JOIN-${String(joinRequestCount + 1).padStart(4, "0")}`;

            const now = new Date();

            /*
            |--------------------------------------------------------------------------
            | Create USER
            |--------------------------------------------------------------------------
            */

            const userDocument = {
                user_id: user_id,

                firebase_uid:
                    firebase_uid,

                email: email,

                role: "teacher",

                school_id: school_id,

                status: "pending",

                email_verified: true,

                created_at: now,

                updated_at: now,
            };

            /*
            |--------------------------------------------------------------------------
            | Create TEACHER
            |--------------------------------------------------------------------------
            */

            const updateteacherDocument = {
                user_id: user_id,

                firebase_uid:
                    firebase_uid,

                full_name:
                    `${registrationData.first_name.trim()} ${registrationData.last_name.trim()}`,

                address:
                    registrationData.address ||
                    null,

                city:
                    registrationData.city ||
                    null,

                country:
                    registrationData.country ||
                    "Bangladesh",

                status: "pending",

                updated_at: now,
            };


            const joinRequestDocument = {
                join_request_id: join_request_id,

                school_id: school_id,

                user_id: user_id,

                teacher_id: existingEmail.teacher_id,

                firebase_uid:
                    firebase_uid,

                role: "teacher",

                status: "pending",

                requested_by:
                    "teacher",

                created_at: now,

                updated_at: now,
            };

            /*
            |--------------------------------------------------------------------------
            | Insert documents
            |--------------------------------------------------------------------------
            */


            await db
                .collection("users")
                .insertOne(
                    userDocument
                );

            try {

                await db
                    .collection("teachers")
                    .findOneAndUpdate(
                        {
                            email: email,
                            school_id: school_id,
                        },
                        {
                            $set: updateteacherDocument,
                        },
                        {
                            returnDocument: "after",
                        }
                    );

            } catch (error) {

                throw error;
            }

            try {

                await db
                    .collection(
                        "school_join_requests"
                    )
                    .insertOne(
                        joinRequestDocument
                    );

            } catch (error) {

                await db
                    .collection("users")
                    .deleteOne({
                        user_id: user_id,
                    });

                throw error;
            }

            /*
            |--------------------------------------------------------------------------
            | Return result
            |--------------------------------------------------------------------------
            */

            return {
                user_id:
                    user_id.toString(),

                teacher_id:
                    existingEmail.teacher_id.toString(),

                join_request_id:
                    join_request_id.toString(),

                school_id:
                    school_id.toString(),

                school_name:
                    school.name ||
                    school.school_name ||
                    null,

                status:
                    "pending",
            };

        }

        /*
        |--------------------------------------------------------------------------
        | Prepare IDs
        |--------------------------------------------------------------------------
        */
        const userCount = await db
            .collection("users")
            .countDocuments();
        const user_id =
            `USER-${String(userCount + 1).padStart(4, "0")}`;

        const teacherCount = await db
            .collection("teachers")
            .countDocuments();
        const teacher_id =
            `TC-${String(teacherCount + 1).padStart(4, "0")}`;

        const joinRequestCount = await db
            .collection("school_join_requests")
            .countDocuments();

        const join_request_id =
            `JOIN-${String(joinRequestCount + 1).padStart(4, "0")}`;

        const now = new Date();

        /*
        |--------------------------------------------------------------------------
        | Create USER
        |--------------------------------------------------------------------------
        */

        const userDocument = {
            user_id: user_id,

            firebase_uid:
                firebase_uid,

            email: email,

            role: "teacher",

            school_id: school_id,

            status: "pending",

            email_verified: true,

            created_at: now,

            updated_at: now,
        };

        /*
        |--------------------------------------------------------------------------
        | Create TEACHER
        |--------------------------------------------------------------------------
        */

        const teacherDocument = {
            teacher_id: teacher_id,

            user_id: user_id,

            firebase_uid:
                firebase_uid,

            school_id: school_id,

            first_name:
                registrationData.first_name
                    .trim(),

            last_name:
                registrationData.last_name
                    .trim(),

            full_name:
                `${registrationData.first_name.trim()} ${registrationData.last_name.trim()}`,

            email: email,

            phone:
                registrationData.phone ||
                null,

            gender:
                registrationData.gender ||
                null,

            date_of_birth:
                registrationData.date_of_birth ||
                null,

            address:
                registrationData.address ||
                null,

            city:
                registrationData.city ||
                null,

            country:
                registrationData.country ||
                "Bangladesh",

            status: "pending",

            created_at: now,

            updated_at: now,
        };

        /*
        |--------------------------------------------------------------------------
        | Create SCHOOL JOIN REQUEST
        |--------------------------------------------------------------------------
        */

        const joinRequestDocument = {
            join_request_id: join_request_id,

            school_id: school_id,

            user_id: user_id,

            teacher_id: teacher_id,

            firebase_uid:
                firebase_uid,

            role: "teacher",

            status: "pending",

            requested_by:
                "teacher",

            created_at: now,

            updated_at: now,
        };

        /*
        |--------------------------------------------------------------------------
        | Insert documents
        |--------------------------------------------------------------------------
        */

        await db
            .collection("users")
            .insertOne(
                userDocument
            );

        try {

            await db
                .collection("teachers")
                .insertOne(
                    teacherDocument
                );

        } catch (error) {

            /*
            | If teacher insertion fails,
            | remove the user we just created.
            */

            await db
                .collection("users")
                .deleteOne({
                    user_id: user_id,
                });

            throw error;
        }

        try {

            await db
                .collection(
                    "school_join_requests"
                )
                .insertOne(
                    joinRequestDocument
                );

        } catch (error) {

            /*
            | Roll back teacher + user.
            */

            await db
                .collection("teachers")
                .deleteOne({
                    teacher_id: teacher_id,
                });

            await db
                .collection("users")
                .deleteOne({
                    user_id: user_id,
                });

            throw error;
        }

        /*
        |--------------------------------------------------------------------------
        | Return result
        |--------------------------------------------------------------------------
        */

        return {
            user_id:
                user_id.toString(),

            teacher_id:
                teacher_id.toString(),

            join_request_id:
                join_request_id.toString(),

            school_id:
                school_id.toString(),

            school_name:
                school.name ||
                school.school_name ||
                null,

            status:
                "pending",
        };
    };