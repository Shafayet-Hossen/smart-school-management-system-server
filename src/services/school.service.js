import { getDb } from "../database/mongodb.js";

export const searchSchools = async (searchTerm) => {
    const db = getDb();

    const schoolsCollection = db.collection("schools");

    const regex = new RegExp(
        escapeRegex(searchTerm),
        "i"
    );

    const schools = await schoolsCollection
        .find(
            {
                $or: [
                    {
                        name: regex,
                    },
                    {
                        eiin: regex,
                    },
                    {
                        email: regex,
                    },
                ],
            },
            {
                projection: {
                    school_id: 1,
                    name: 1,
                    eiin: 1,
                    email: 1,
                    // address: 1,
                    // logo: 1,
                },
            }
        )
        .limit(10)
        .toArray();

    return schools;
};


/*
|--------------------------------------------------------------------------
| Escape Regular Expression
|--------------------------------------------------------------------------
|
| Prevent user input from being interpreted as a regex pattern.
|
*/

const escapeRegex = (value) => {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
};