import admin from "../config/firebase-admin.js";

import {
    findUserByFirebaseUid,
    updateUserLastLogin,
} from "../repositories/user.repository.js";

export const authenticateReg = async (
    req,
    res,
    next
) => {
    try {
        const authorization =
            req.headers.authorization;
        console.log("Authorization Header:", authorization);
        console.log("authenticateReg", req.body)
        if (!authorization) {
            return res.status(401).json({
                success: false,
                message:
                    "Authorization header is required",
            });
        }

        if (
            !authorization.startsWith("Bearer ")
        ) {
            return res.status(401).json({
                success: false,
                message:
                    "Authorization header must use Bearer token",
            });
        }

        const idToken =
            authorization.substring(7).trim();
        console.log("auth_middleware", idToken);

        if (!idToken) {
            return res.status(401).json({
                success: false,
                message:
                    "Authentication token is missing",
            });
        }

        // --------------------------------------
        // Verify Firebase ID Token
        // --------------------------------------
        const firebaseUser =
            await admin.verifyIdToken(idToken);
        console.log("FirebaseUser:", firebaseUser)

        // --------------------------------------
        // Find Application User in MongoDB
        // --------------------------------------
        // const user =
        //     await findUserByFirebaseUid(
        //         firebaseUser.uid
        //     );

        // if (user) {
        //     return res.status(403).json({
        //         success: false,
        //         message:
        //             "Firebase account is authenticate",
        //     });
        // }

        // --------------------------------------
        // Check Account Status
        // --------------------------------------

        // if (user.status !== "active") {
        //     return res.status(403).json({
        //         success: false,
        //         message:
        //             "User account is not active",
        //     });
        // }

        // --------------------------------------
        // Attach Authentication Context
        // --------------------------------------

        req.firebase_user = firebaseUser;

        // req.user = user;
        // console.log("Authentication", req.user)

        req.auth = {
            // user_id: firebaseUser.uid,
            firebase_uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            // school_id: user.school_id,
            // role: user.role,
        };

        // --------------------------------------
        // Update Last Login
        // --------------------------------------

        // await updateUserLastLogin(
        //   user.user_id
        // );

        next();
    } catch (error) {
        console.error(
            "Authentication middleware error:",
            error.message
        );

        return res.status(401).json({
            success: false,
            message:
                "Invalid or expired authentication token",
        });
    }
};