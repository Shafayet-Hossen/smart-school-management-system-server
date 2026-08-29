import { approveParentRequest, getParentRequests, rejectParentRequest } from "../services/schoolAdminParentRequestService.js";
import { approveStudentRequest, getStudentRequests, rejectStudentRequest } from "../services/schoolAdminStudentRequestService.js";
import { 
    approveTeacherRequest,
    getTeacherRequests, 
    rejectTeacherRequest 
} from "../services/schoolAdminTeacherRequestService.js";


export const getTeacherRequestsController = async (req, res) => {

        try {

            const data =
                await getTeacherRequests({
                    schoolId:
                        req.auth.school_id,
                });


            return res.status(200).json({

                success: true,

                data,

            });

        } catch (error) {

            console.error(
                "Get teacher requests error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Unable to load teacher requests.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Approve Teacher Request
|--------------------------------------------------------------------------
*/

export const approveTeacherRequestController =
    async (req, res) => {

        try {

            const result =
                await approveTeacherRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request approved successfully.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Approve teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to approve teacher request.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Reject Teacher Request
|--------------------------------------------------------------------------
*/

export const rejectTeacherRequestController =
    async (req, res) => {

        try {

            const result =
                await rejectTeacherRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                    reason:
                        req.body.reason,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request rejected.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Reject teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to reject teacher request.",

            });

        }

    };


// get parent request controller
export const getParentRequestsController = async (req, res) => {

        try {

            const data =
                await getParentRequests({
                    schoolId:
                        req.auth.school_id,
                });


            return res.status(200).json({

                success: true,

                data,

            });

        } catch (error) {

            console.error(
                "Get teacher requests error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Unable to load teacher requests.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Approve Parent Request
|--------------------------------------------------------------------------
*/

export const approveParentRequestController =
    async (req, res) => {

        try {

            const result =
                await approveParentRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request approved successfully.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Approve teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to approve teacher request.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Reject Parent Request
|--------------------------------------------------------------------------
*/

export const rejectParentRequestController =
    async (req, res) => {

        try {

            const result =
                await rejectParentRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                    reason:
                        req.body.reason,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request rejected.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Reject teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to reject teacher request.",

            });

        }

    };



// get student request controller
export const getStudentRequestsController = async (req, res) => {

        try {

            const data =
                await getStudentRequests({
                    schoolId:
                        req.auth.school_id,
                });


            return res.status(200).json({

                success: true,

                data,

            });

        } catch (error) {

            console.error(
                "Get teacher requests error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Unable to load teacher requests.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Approve student Request
|--------------------------------------------------------------------------
*/

export const approveStudentRequestController =
    async (req, res) => {

        try {

            const result =
                await approveStudentRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request approved successfully.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Approve teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to approve teacher request.",

            });

        }

    };


/*
|--------------------------------------------------------------------------
| Reject student Request
|--------------------------------------------------------------------------
*/

export const rejectStudentRequestController =
    async (req, res) => {

        try {

            const result =
                await rejectStudentRequest({

                    requestId:
                        req.params.requestId,

                    schoolId:
                        req.auth.school_id,

                    adminUserId:
                        req.auth.user_id,

                    reason:
                        req.body.reason,

                });


            return res.status(200).json({

                success: true,

                message:
                    "Teacher request rejected.",

                data:
                    result,

            });

        } catch (error) {

            console.error(
                "Reject teacher request error:",
                error
            );


            if (
                error.code ===
                "REQUEST_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Teacher request was not found.",

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "Unable to reject teacher request.",

            });

        }

    };