import { ObjectId } from "mongodb";
import { searchSchools } from "../services/school.service.js";
import { getClassSectionsService, getSchoolClassesService } from "../services/schoolClassService.js";

export const searchSchoolsController = async (req, res) => {
    try {
        const { q } = req.query;

        // Validate search query
        if (!q || typeof q !== "string" || !q.trim()) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide a school name, EIIN or email to search.",
            });
        }

        const searchTerm = q.trim();

        // Prevent unnecessarily large searches
        if (searchTerm.length < 2) {
            return res.status(400).json({
                success: false,
                message:
                    "Please enter at least 2 characters to search.",
            });
        }

        const schools = await searchSchools(searchTerm);

        console.log("searchSchool", schools);

        return res.status(200).json({
            success: true,
            message: "Schools retrieved successfully.",
            data: schools,
        });
    } catch (error) {
        console.error("Search schools error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to search schools.",
        });
    }
};

export const getSchoolClassesController = async (
    req,
    res
) => {

    try {

        const { schoolId } = req.params;


        /*
        |--------------------------------------------------------------------------
        | Validate school ID
        |--------------------------------------------------------------------------
        */

        if (!schoolId) {

            return res.status(400).json({
                success: false,
                message: "School ID is required.",
            });

        }


        /*
        |--------------------------------------------------------------------------
        | Service
        |--------------------------------------------------------------------------
        */

        const classes =
            await getSchoolClassesService(
                schoolId
            );


        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return res.status(200).json({

            success: true,

            classes,

        });

    } catch (error) {

        console.error(
            "Get school classes error:",
            error
        );


        /*
        |--------------------------------------------------------------------------
        | Not Found
        |--------------------------------------------------------------------------
        */

        if (
            error.message ===
            "School not found."
        ) {

            return res.status(404).json({

                success: false,

                message:
                    "School not found.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Generic Error
        |--------------------------------------------------------------------------
        */

        return res.status(500).json({

            success: false,

            message:
                "Unable to load school classes.",

        });

    }
};

export const getClassSectionsController = async (
    req,
    res
) => {

    try {

        const { classId } = req.params;

        // const school_id = req.body.school_id;

        // console.log("getclassSectionController: body:",req.payload);
        /*
        |--------------------------------------------------------------------------
        | Validate class ID
        |--------------------------------------------------------------------------
        */

        if (!ObjectId.isValid(classId)) {

            return res.status(400).json({

                success: false,

                message:
                    "Class ID is required.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Call Service
        |--------------------------------------------------------------------------
        */

        const sections =
            await getClassSectionsService(
            //    school_id, 
               classId
            );


        /*
        |--------------------------------------------------------------------------
        | Success Response
        |--------------------------------------------------------------------------
        */

        return res.status(200).json({

            success: true,

            sections,

        });

    } catch (error) {

        console.error(
            "Get class sections error:",
            error
        );


        /*
        |--------------------------------------------------------------------------
        | Invalid ObjectId
        |--------------------------------------------------------------------------
        */

        if (
            error.message ===
            "Invalid class ID."
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid class ID.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Class Not Found
        |--------------------------------------------------------------------------
        */

        if (
            error.message ===
            "Class not found."
        ) {

            return res.status(404).json({

                success: false,

                message:
                    "Class not found.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Server Error
        |--------------------------------------------------------------------------
        */

        return res.status(500).json({

            success: false,

            message:
                "Unable to load class sections.",

        });

    }
};