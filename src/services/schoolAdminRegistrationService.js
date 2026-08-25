import { getDb } from "../database/mongodb.js";
import { ObjectId } from "mongodb";


export const schoolAdminRegistrationService = async ({
    firebase_user,
    data,
}) => {

    const db = getDb();

    /*
    |--------------------------------------------------------------------------
    | Firebase Identity
    |--------------------------------------------------------------------------
    */

    const firebase_uid = firebase_user.uid;
    const email = firebase_user.email;


    /*
    |--------------------------------------------------------------------------
    | Basic Firebase Verification
    |--------------------------------------------------------------------------
    */

    if (!firebase_user.email_verified) {
        throw new Error(
            "Email address has not been verified."
        );
    }

    if (!email) {
        throw new Error(
            "Firebase account does not contain an email address."
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Collections
    |--------------------------------------------------------------------------
    */

    const usersCollection =
        db.collection("users");

    const schoolsCollection =
        db.collection("schools");

    const subscriptionPlansCollection =
        db.collection("subscription_plans");

    const subscriptionsCollection =
        db.collection("subscriptions");


    /*
    |--------------------------------------------------------------------------
    | Check Existing Firebase User
    |--------------------------------------------------------------------------
    */

    const existingUser =
        await usersCollection.findOne({
            firebase_uid: firebase_uid,
        });

    if (existingUser) {

        throw new Error(
            "A user account is already registered with this Firebase account."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Check School Email
    |--------------------------------------------------------------------------
    */

    if (data.school_email) {

        const existingSchool =
            await schoolsCollection.findOne({
                email: data.school_email.trim().toLowerCase(),
            });

        if (existingSchool) {

            throw new Error(
                "A school with this email address already exists."
            );

        }

    }


    /*
    |--------------------------------------------------------------------------
    | Generate IDs
    |--------------------------------------------------------------------------
    */
    //    for school Id
    const schoolCount = await db
        .collection("schools")
        .countDocuments();

    const school_id =
        `SCH-${String(schoolCount + 1).padStart(4, "0")}`;

    // const school_id = new ObjectId();

    //    for User Id
    const userCount = await db
        .collection("users")
        .countDocuments();

    const user_id =
        `USER-${String(userCount + 1).padStart(4, "0")}`;

    // const user_id = firebase_uid;


    /*
    |--------------------------------------------------------------------------
    | Create School
    |--------------------------------------------------------------------------
    */

    const now = new Date();

    const schoolDocument = {

        school_id: school_id,

        name: data.school_name?.trim(),

        type: data.school_type || null,

        email:
            data.school_email
                ?.trim()
                .toLowerCase() || null,

        phone:
            data.school_phone?.trim() || null,

        eiin:
            data.eiin?.trim() || null,

        address: {

            division:
                data.division || null,

            district:
                data.district || null,

            upazila:
                data.upazila || null,

            address:
                data.address || null,

        },

        website:
            data.website?.trim() || null,

        status: "active",

        created_by: user_id,

        created_at: now,

        updated_at: now,

    };


    /*
    |--------------------------------------------------------------------------
    | Create School Admin User
    |--------------------------------------------------------------------------
    */

    const userDocument = {

        user_id: user_id,

        firebase_uid: firebase_uid,

        email:
            email.trim().toLowerCase(),

        first_name:
            data.first_name?.trim(),

        last_name:
            data.last_name?.trim(),

        phone:
            data.phone?.trim() || null,

        gender:
            data.gender || null,

        date_of_birth:
            data.date_of_birth
                ? new Date(data.date_of_birth)
                : null,

        role: "school_admin",

        school_id: school_id,

        status: "active",

        email_verified: true,

        created_at: now,

        updated_at: now,

    };


    /*
    |--------------------------------------------------------------------------
    | Find FREE Subscription Plan
    |--------------------------------------------------------------------------
    */

    const freePlan =
        await subscriptionPlansCollection.findOne({
            $or: [
                {
                    slug: "free",
                },
                {
                    name: "Free",
                },
            ],
            status: "active",
        });


    if (!freePlan) {

        throw new Error(
            "FREE subscription plan was not found."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Create Subscription
    |--------------------------------------------------------------------------
    */
    const subscriptionCount = await db
        .collection("subscriptions")
        .countDocuments();

    const subscription_id =
        `SUBSCRIP-${String(subscriptionCount + 1).padStart(4, "0")}`;

    // const subscription_id = new ObjectId();

    const subscriptionDocument = {

        subscription_id: subscription_id,

        school_id: school_id,

        name: freePlan.name,

        status: "active",

        start_date: now,

        end_date: null,

        auto_renew: false,

        created_at: now,

        updated_at: now,

    };


    /*
    |--------------------------------------------------------------------------
    | Insert Data
    |--------------------------------------------------------------------------
    |
    | We insert school, user and subscription together.
    |
    */

    let schoolCreated = false;
    let userCreated = false;
    let subscriptionCreated = false;

    try {

        /*
        |--------------------------------------------------------------------------
        | Create School
        |--------------------------------------------------------------------------
        */

        await schoolsCollection.insertOne(
            schoolDocument
        );

        schoolCreated = true;


        /*
        |--------------------------------------------------------------------------
        | Create User
        |--------------------------------------------------------------------------
        */

        await usersCollection.insertOne(
            userDocument
        );

        userCreated = true;


        /*
        |--------------------------------------------------------------------------
        | Create Subscription
        |--------------------------------------------------------------------------
        */

        await subscriptionsCollection.insertOne(
            subscriptionDocument
        );

        subscriptionCreated = true;


    } catch (error) {

        console.error(
            "School Admin registration database error:",
            error
        );


        /*
        |--------------------------------------------------------------------------
        | Rollback Subscription
        |--------------------------------------------------------------------------
        */

        if (subscriptionCreated) {
            await subscriptionsCollection.deleteOne({
                subscription_id: subscription_id,
            });
        }


        /*
        |--------------------------------------------------------------------------
        | Rollback User
        |--------------------------------------------------------------------------
        */

        if (userCreated) {
            await usersCollection.deleteOne({
                user_id: user_id,
            });
        }


        /*
        |--------------------------------------------------------------------------
        | Rollback School
        |--------------------------------------------------------------------------
        */

        if (schoolCreated) {
            await schoolsCollection.deleteOne({
                school_id: school_id,
            });
        }


        throw error;
    }
    /*
    |--------------------------------------------------------------------------
    | Return Registration Information
    |--------------------------------------------------------------------------
    */

    return {

        school_id:
            school_id.toString(),

        user_id:
            user_id.toString(),

        subscription_id:
            subscription_id.toString(),

        plan_name:
            freePlan.name.toString(),
    };

};