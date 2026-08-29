import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


/*
|--------------------------------------------------------------------------
| Get Classes For School
|--------------------------------------------------------------------------
*/

export const getSchoolClassesService = async (
    schoolId
) => {

    const db = getDb();


    /*
    |--------------------------------------------------------------------------
    | Validate ObjectId
    |--------------------------------------------------------------------------
    */

    if (!schoolId) {

        throw new Error(
            "Invalid school ID."
        );

    }


  

    /*
    |--------------------------------------------------------------------------
    | Verify School Exists
    |--------------------------------------------------------------------------
    */

    const school =
        await db
            .collection("schools")
            .findOne(
                {
                    school_id: schoolId,

                    /*
                    |--------------------------------------------------------------------------
                    | Only active schools
                    |--------------------------------------------------------------------------
                    */

                    status: "active",
                },
                {
                    projection: {
                        // _id: 1,
                        school_id:1,
                    },
                }
            );


    if (!school) {

        throw new Error(
            "School not found."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Get Classes
    |--------------------------------------------------------------------------
    |
    | IMPORTANT:
    |
    | school_id is used for tenant isolation.
    |
    */

    const classes =
        await db
            .collection("classes")
            .find(
                {
                    school_id:
                        schoolId,

                    status: "active",
                },
                {
                    projection: {
                        // _id: 1,

                        school_id: 1,

                        name: 1,

                        class_code: 1,

                        level: 1,

                        order: 1,
                    },
                }
            )
            .sort({
                order: 1,

                name: 1,
            })
            .toArray();


    /*
    |--------------------------------------------------------------------------
    | Return Classes
    |--------------------------------------------------------------------------
    */

    return classes;
};


export const getClassSectionsService = async (
    classId
) => {

    const db = getDb();


    /*
    |--------------------------------------------------------------------------
    | Validate ObjectId
    |--------------------------------------------------------------------------
    */

    if (!ObjectId.isValid(classId)) {

        throw new Error(
            "Invalid class ID."
        );

    }


    const classObjectId =
        new ObjectId(classId);


    /*
    |--------------------------------------------------------------------------
    | Verify Class Exists
    |--------------------------------------------------------------------------
    */

    const classData =
        await db
            .collection("classes")
            .findOne(
                {
                    // school_id : school_id,

                    _id: classObjectId,

                    status: "active",
                },
                {
                    projection: {
                        _id: 1,
                        class_code: 1,
                        school_id: 1,
                    },
                }
            );


    if (!classData) {

        throw new Error(
            "Class not found."
        );

    }
    console.log("getClassSectionService: classData:", classData)

    /*
    |--------------------------------------------------------------------------
    | Get Sections
    |--------------------------------------------------------------------------
    |
    | IMPORTANT:
    |
    | We filter using class_id.
    |
    */

    const sections =
        await db
            .collection("sections")
            .find(
                {
                    school_id: classData.school_id,

                    class_code: classData.class_code,

                    status: "active",
                },
                {
                    projection: {

                        class_code: 1,

                        // class_id: 1,

                        school_id: 1,

                        name: 1,

                        // section_name: 1,

                        section_code: 1,

                        order: 1,

                    },
                }
            )
            .sort({
                order: 1,

                name: 1,
            })
            .toArray();


    /*
    |--------------------------------------------------------------------------
    | Return
    |--------------------------------------------------------------------------
    */

    return sections;
};