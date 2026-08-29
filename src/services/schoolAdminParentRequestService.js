import { ObjectId } from "mongodb";

import { getDb } from "../database/mongodb.js";


/*
|--------------------------------------------------------------------------
| Get Pending Parent Requests
|--------------------------------------------------------------------------
*/

export const getParentRequests =
    async ({
        schoolId,
    }) => {

        const db =
            getDb();
        // console.log("getParentRequests: school_id",schoolId)
        const requests =
            await db
                .collection(
                    "parent_school_requests"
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
                                "parents",

                            localField:
                                "user_id",

                            foreignField:
                                "user_id",

                            as:
                                "parent",

                        },
                    },

                    {
                        $unwind: {

                            path:
                                "$parent",

                            preserveNullAndEmptyArrays:
                                true,

                        },
                    },

                    {
                        $project: {

                            _id: 1,

                            parent_id:
                                1,

                            school_id:
                                1,

                            status:
                                1,

                            created_at:
                                1,

                            first_name:
                                "$parent.first_name"||null,

                            last_name:
                                "$parent.last_name"||null,

                            email:
                                "$parent.email"||null,

                            phone:
                                "$parent.phone"||null,

                        },
                    },

                ])
                .toArray();
                // console.log("getParentRequsets:",requests)

        return requests;

    };


/*
|--------------------------------------------------------------------------
| Approve Parent Request
|--------------------------------------------------------------------------
*/

export const approveParentRequest =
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
                    "parent_school_requests"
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
                "parent_school_requests"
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
            .collection("parents")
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
| Reject Parent Request
|--------------------------------------------------------------------------
*/

export const rejectParentRequest =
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
                    "parent_school_requests"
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
                "parent_school_requests"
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
                "parents"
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