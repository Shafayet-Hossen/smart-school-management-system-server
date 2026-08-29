import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


/*
|--------------------------------------------------------------------------
| Get Pending Student Requests
|--------------------------------------------------------------------------
*/

export const getStudentRequests =
    async ({
        schoolId,
    }) => {

        const db =
            getDb();
        // console.log("getParentRequests: school_id",schoolId)
        const requests =
            await db
                .collection(
                    "student_requests"
                )
                .aggregate([

                    {
                        $match: {

                            school_id:
                                schoolId,

                            status:
                                "pending",

                        },
                    },

                    {
                        $sort: {
                            created_at:
                                -1,
                        },
                    },

                    {
                        $lookup: {

                            from:
                                "students",

                            localField:
                                "user_id",

                            foreignField:
                                "user_id",

                            as:
                                "student",

                        },
                    },

                    {
                        $unwind: {

                            path:
                                "$student",

                            preserveNullAndEmptyArrays:
                                true,

                        },
                    },

                    {
                        $project: {

                            _id: 1,

                            school_id:
                                1,

                            status:
                                1,


                            requested_at:
                                1,

                            first_name:
                                "$student.first_name" || null,

                            last_name:
                                "$student.last_name" || null,

                            email:
                                "$student.email" || null,


                            class_name:
                                "$student.class_name" || null,

                            section_name:
                                "$student.section_name" || null,

                            roll_number:
                                "$student.roll_number" || null,

                        },
                    },

                ])
                .toArray();
        // console.log("getParentRequsets:",requests)

        return requests;

    };


/*
|--------------------------------------------------------------------------
| Approve Student Request
|--------------------------------------------------------------------------
*/

export const approveStudentRequest =
    async ({
        requestId,
        schoolId,
        adminUserId,
    }) => {

        const db =
            getDb();


        const requestObjectId =
            new ObjectId(requestId);

        // const schoolObjectId =
        //     new ObjectId(schoolId);


        const request =
            await db
                .collection(
                    "student_requests"
                )
                .findOne({

                    _id:
                        requestObjectId,

                    school_id:
                        schoolId,

                    status:
                        "pending",

                });


        if (!request) {

            const error =
                new Error(
                    "Teacher request not found."
                );

            error.code =
                "REQUEST_NOT_FOUND";

            throw error;

        }


        const now =
            new Date();


        /*
        |--------------------------------------------------------------------------
        | Update request
        |--------------------------------------------------------------------------
        */

        await db
            .collection(
                "student_requests"
            )
            .updateOne(

                {
                    _id:
                        requestObjectId,

                    school_id:
                        schoolId,

                    status:
                        "pending",
                },

                {
                    $set: {

                        status:
                            "approved",

                        reviewed_by:
                            adminUserId,

                        reviewed_at:
                            now,

                        updated_at:
                            now,

                    },
                }

            );


        /*
        |--------------------------------------------------------------------------
        | Update Teacher
        |--------------------------------------------------------------------------
        */

        await db
            .collection("students")
            .updateOne(

                {
                    user_id:
                        request.user_id,
                    school_id:
                        schoolId
                },

                {
                    $set: {

                        status:
                            "active",

                        updated_at:
                            now,

                    },
                }

            );

        await db
            .collection("users")
            .updateOne(

                {
                    user_id:
                        request.user_id,
                    school_id:
                        schoolId
                },

                {
                    $set: {

                        status:
                            "active",

                        updated_at:
                            now,

                    },
                }

            );


        return {

            request_id:
                requestObjectId.toString(),

            status:
                "approved",

        };

    };


/*
|--------------------------------------------------------------------------
| Reject Student Request
|--------------------------------------------------------------------------
*/

export const rejectStudentRequest =
    async ({
        requestId,
        schoolId,
        adminUserId,
        reason,
    }) => {

        const db =
            getDb();


        const requestObjectId =
            new ObjectId(requestId);


        const request =
            await db
                .collection(
                    "student_requests"
                )
                .findOne({

                    _id:
                        requestObjectId,

                    school_id:
                        schoolId,

                    status:
                        "pending",

                });


        if (!request) {

            const error =
                new Error(
                    "Teacher request not found."
                );

            error.code =
                "REQUEST_NOT_FOUND";

            throw error;

        }


        const now =
            new Date();


        await db
            .collection(
                "student_requests"
            )
            .updateOne(

                {
                    _id:
                        requestObjectId,

                    school_id:
                        schoolId,

                    status:
                        "pending",

                },

                {
                    $set: {

                        status:
                            "rejected",

                        reviewed_by:
                            adminUserId,

                        reviewed_at:
                            now,

                        rejection_reason:
                            reason?.trim() ||
                            "Request rejected by school administrator.",

                        updated_at:
                            now,

                    },
                }

            );

       await db
            .collection(
                "students"
            )
            .updateOne(

                {
                    user_id:
                        request.user_id,

                    school_id:
                        schoolId,

                    status:
                        "pending",

                },

                {
                    $set: {

                        status:
                            "rejected",

                        reviewed_by:
                            adminUserId,


                        reviewed_at:
                            now,

                        rejection_reason:
                            reason?.trim() ||
                            "Request rejected by school administrator.",

                        updated_at:
                            now,

                    },
                }

            );
            // console.log("schoolAdminStduentRequestService-studentService: ",studentReject)

        await db
            .collection(
                "users"
            )
            .updateOne(

                {
                    user_id:
                        request.user_id,

                    school_id:
                        schoolId,

                    status:
                        "pending",

                },

                {
                    $set: {

                        status:
                            "rejected",

                        reviewed_by:
                            adminUserId,


                        reviewed_at:
                            now,

                        rejection_reason:
                            reason?.trim() ||
                            "Request rejected by school administrator.",

                        updated_at:
                            now,

                    },
                }

            );


        return {

            request_id:
                requestObjectId.toString(),

            status:
                "rejected",

        };

    };