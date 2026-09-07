
import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


/*
|--------------------------------------------------------------------------
| Get Current User Profile
|--------------------------------------------------------------------------
*/

export const getProfileService = async (
    authenticatedUser
) => {

    const db = getDb();


    /*
    |--------------------------------------------------------------------------
    | Firebase UID
    |--------------------------------------------------------------------------
    |
    | This value comes from the verified Firebase ID token.
    |
    */

    const firebaseUid =
        authenticatedUser.firebase_uid;


    if (!firebaseUid) {

        throw new Error(
            "Firebase UID is missing."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Find User
    |--------------------------------------------------------------------------
    */

    const user =
        await db
            .collection("users")
            .findOne({

                firebase_uid:
                    firebaseUid,

            });


    if (!user) {

        return null;

    }


    /*
    |--------------------------------------------------------------------------
    | Common User Information
    |--------------------------------------------------------------------------
    */

    const baseProfile = {

        user_id:
            user.user_id,

        firebase_uid:
            user.firebase_uid,

        role:
            user.role,

        email:
            user.email,

        first_name:
            user.first_name,

        last_name:
            user.last_name,

        phone:
            user.phone,

        status:
            user.status,

    };


    /*
    |--------------------------------------------------------------------------
    | Role Based Profile
    |--------------------------------------------------------------------------
    */

    switch (user.role) {


        /*
        |--------------------------------------------------------------------------
        | School Admin
        |--------------------------------------------------------------------------
        */

        case "school_admin": {

            // const admin =
            //     await db
            //         .collection("school_admins")
            //         .findOne({

            //             user_id:
            //                 user.user_id,

            //         });


            // if (!admin) {

            //     return baseProfile;

            // }


            let school = null;


            /*
            |--------------------------------------------------------------------------
            | Load School
            |--------------------------------------------------------------------------
            */

            if (user.school_id) {

                school =
                    await db
                        .collection("schools")
                        .findOne({

                            school_id:
                                    user.school_id

                        });

            }


            return {

                ...baseProfile,

                school_id:
                    user.school_id,

                school: school
                    ? {

                        school_id:
                            school.school_id,

                        name:
                            school.name,

                        eiin:
                            school.eiin,

                        email:
                            school.email,

                        phone:
                            school.phone,

                    }
                    : null,

            };

        }


        /*
        |--------------------------------------------------------------------------
        | Teacher
        |--------------------------------------------------------------------------
        */

        case "teacher": {

            const teacher =
                await db
                    .collection("teachers")
                    .findOne({

                        user_id:
                            user.user_id,

                    });


            if (!teacher) {

                return baseProfile;

            }


            let school = null;


            /*
            |--------------------------------------------------------------------------
            | Load School
            |--------------------------------------------------------------------------
            */

            if (teacher.school_id) {

                school =
                    await db
                        .collection("schools")
                        .findOne({

                            school_id:
                                    teacher.school_id

                        });

            }


            return {

                ...baseProfile,

                teacher_id:
                    teacher.teacher_id,

                school_id:
                    teacher.school_id,

                // employee_id:
                //     teacher.employee_id,

                gender:
                    teacher.gender,

                date_of_birth:
                    teacher.date_of_birth,

                // designation:
                //     teacher.designation,

                // department:
                //     teacher.department,

                // subject:
                //     teacher.subject,

                // qualification:
                //     teacher.qualification,

                // joining_date:
                //     teacher.joining_date,

                status:
                    teacher.status,

                school: school
                    ? {

                        school_id:
                            school.school_id,

                        name:
                            school.name,

                        eiin:
                            school.eiin,

                        email:
                            school.email,

                        phone:
                            school.phone,

                    }
                    : null,

            };

        }


        /*
        |--------------------------------------------------------------------------
        | Student
        |--------------------------------------------------------------------------
        */

        case "student": {

            const student =
                await db
                    .collection("students")
                    .findOne({

                        user_id:
                            user.user_id,

                    });


            if (!student) {

                return baseProfile;

            }


            let school = null;

            let classData = null;

            let section = null;


            /*
            |--------------------------------------------------------------------------
            | Load School
            |--------------------------------------------------------------------------
            */

            if (student.school_id) {

                school =
                    await db
                        .collection("schools")
                        .findOne({

                            school_id:
                                    student.school_id
                        });

            }


            /*
            |--------------------------------------------------------------------------
            | Load Class
            |--------------------------------------------------------------------------
            */

            if (student.class_code) {

                classData =
                    await db
                        .collection("classes")
                        .findOne({

                            class_code:
                                    student.class_code

                        });

            }


            /*
            |--------------------------------------------------------------------------
            | Load Section
            |--------------------------------------------------------------------------
            */

            if (student.section_id) {

                section =
                    await db
                        .collection("sections")
                        .findOne({

                            _id:
                                toObjectId(
                                    student.section_id
                                ),

                        });

            }


            return {

                ...baseProfile,

                student_id:
                    student.student_id,

                school_id:
                    student.school_id,

                // student_code:
                //     student.student_code,

                roll_number:
                    student.roll_number,

                gender:
                    student.gender,

                date_of_birth:
                    student.date_of_birth,

                // admission_date:
                //     student.admission_date,

                school: school
                    ? {

                        school_id:
                            school._id,

                        name:
                            school.name,

                        eiin:
                            school.eiin,

                        email:
                            school.email,

                        phone:
                            school.phone,

                    }
                    : null,

                class: classData
                    ? {

                        class_code:
                            classData.class_code,

                        name:
                            classData.name,

                    }
                    : null,

                section: section
                    ? {

                        _id:
                            section._id,

                        name:
                            section.name,

                    }
                    : null,

            };

        }


        /*
        |--------------------------------------------------------------------------
        | Parent
        |--------------------------------------------------------------------------
        */

        case "parent": {

            const parent =
                await db
                    .collection("parents")
                    .findOne({

                        user_id:
                            user.user_id,

                    });


            if (!parent) {

                return baseProfile;

            }


            return {

                ...baseProfile,

                parent_id:
                    parent.parent_id,

                // occupation:
                    // parent.occupation,

                // relationship:
                //     parent.relationship,

                // address:
                //     parent.address,

            };

        }


        /*
        |--------------------------------------------------------------------------
        | Unknown Role
        |--------------------------------------------------------------------------
        */

        default:

            return baseProfile;

    }

};


/*
|--------------------------------------------------------------------------
| ObjectId Helper
|--------------------------------------------------------------------------
|
| Your database may contain IDs either as ObjectId or strings.
| This helper prevents ObjectId conversion errors.
|
*/

function toObjectId(value) {

    if (!value) {

        return null;

    }


    if (value instanceof ObjectId) {

        return value;

    }


    if (
        typeof value === "string" &&
        ObjectId.isValid(value)
    ) {

        return new ObjectId(value);

    }


    return value;

}

