import {
    getProfileService,
} from "../services/profileService.js";


/*
|--------------------------------------------------------------------------
| GET /api/profile
|--------------------------------------------------------------------------
| Get the currently authenticated user's role-based profile.
|
*/

export const getProfileController = async (
    req,
    res
) => {

    try {
        const user = req.auth;
        /*
        |--------------------------------------------------------------------------
        | Firebase Authentication Middleware
        |--------------------------------------------------------------------------
        |
        | The authentication middleware should already have
        | attached the Firebase user information to req.user.
        |
        */

        if (!user) {

            return res.status(401).json({

                success: false,

                message:
                    "Authentication required.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Get Profile
        |--------------------------------------------------------------------------
        */

        const profile =
            await getProfileService(user);


        /*
        |--------------------------------------------------------------------------
        | Profile Not Found
        |--------------------------------------------------------------------------
        */

        if (!profile) {

            return res.status(404).json({

                success: false,

                message:
                    "Profile not found.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Success
        |--------------------------------------------------------------------------
        */

        return res.status(200).json({

            success: true,

            data: profile,

        });

    } catch (error) {

        console.error(
            "Get profile error:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Unable to load profile.",

        });

    }

};

