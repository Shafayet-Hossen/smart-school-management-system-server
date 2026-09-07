import admin from "../config/firebase-admin.js";

export const authenticateReg = async (
    req,
    res,
    next
) => {
    try {
        const authorization =
            req.headers.authorization;
            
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
        // console.log("auth_middleware", idToken);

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

        req.firebase_user = firebaseUser;

        req.auth = {
            firebase_uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            role: req.body.role||null,
        };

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