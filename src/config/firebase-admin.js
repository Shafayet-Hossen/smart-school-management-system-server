import {
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        "Firebase Admin environment variables are missing"
      );
    }

    const firebaseConfig = {
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, "\n"),
      }),
    };

    const firebaseApp =
      getApps().length === 0
        ? initializeApp(firebaseConfig)
        : getApps()[0];
        
    // console.log("Authentication is okey");
    
    const admin = getAuth(firebaseApp);

    export default admin;


// export const admin = () => {
//   try {
    

//   }
//   catch (error) {
//     console.error("Error initializing Firebase Admin:", error);
//   };
// }




// import admin from "firebase-admin";

// const projectId = process.env.FIREBASE_PROJECT_ID;
// const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
// const privateKey = process.env.FIREBASE_PRIVATE_KEY;

// if (!projectId) {
//   throw new Error(
//     "FIREBASE_PROJECT_ID is not defined"
//   );
// }

// if (!clientEmail) {
//   throw new Error(
//     "FIREBASE_CLIENT_EMAIL is not defined"
//   );
// }

// if (!privateKey) {
//   throw new Error(
//     "FIREBASE_PRIVATE_KEY is not defined"
//   );
// }

// if (admin.apps.length === 0) {
//   admin.initializeApp({
//     credential: admin.credential.cert({
//       projectId,
//       clientEmail,
//       privateKey: privateKey.replace(/\\n/g, "\n"),
//     }),
//   });
// }

// export default admin;



