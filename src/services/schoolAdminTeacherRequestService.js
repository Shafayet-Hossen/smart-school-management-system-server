import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


/*
|--------------------------------------------------------------------------
| Get Pending Teacher Requests
|--------------------------------------------------------------------------
*/

export const getTeacherRequests =
    async ({
        schoolId,
    }) => {

        const db =
            getDb();

        const requests =
            await db
                .collection(
                    "school_join_requests"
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
                                "teachers",

                            localField:
                                "teacher_id",

                            foreignField:
                                "teacher_id",

                            as:
                                "teacher",

                        },
                    },

                    {
                        $unwind: {

                            path:
                                "$teacher",

                            preserveNullAndEmptyArrays:
                                true,

                        },
                    },

                    {
                        $project: {

                            _id: 1,

                            teacher_id:
                                1,

                            school_id:
                                1,

                            status:
                                1,

                            created_at:
                                1,

                            first_name:
                                "$teacher.first_name"||null,

                            last_name:
                                "$teacher.last_name"||null,

                            email:
                                "$teacher.email"||null,

                            phone:
                                "$teacher.phone"||null,

                        },
                    },

                ])
                .toArray();


        return requests;

    };


/*
|--------------------------------------------------------------------------
| Approve Teacher Request
|--------------------------------------------------------------------------
*/

export const approveTeacherRequest =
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
                    "school_join_requests"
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
                "school_join_requests"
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
            .collection("teachers")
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
| Reject Teacher Request
|--------------------------------------------------------------------------
*/

export const rejectTeacherRequest =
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
                    "school_join_requests"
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
                "school_join_requests"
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
                "teachers"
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