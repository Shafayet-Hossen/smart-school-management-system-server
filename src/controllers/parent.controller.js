import { 
  createParent, 
  getParents, 
  getParentById, 
  deleteParent,
} from "../services/parentService.js";


export const createParentController = async (
  req,
  res
) => {
  try {
    const parent = await createParent(
      req.auth,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Parent added successfully.",
      data: parent,
    });
  } catch (error) {
    console.error(
      "Create parent error:",
      error
    );

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A parent with this information already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add parent.",
    });
  }
};

export const getParentsController = async (
  req,
  res
) => {
  try {
    const parents = await getParents(
      req.auth,
      {
        search: req.query.search,
        relationship: req.query.relationship,
        status: req.query.status,
        registration_status:
          req.query.registration_status,
      }
    );

    return res.status(200).json({
      success: true,
      data: parents,
    });
  } catch (error) {
    console.error(
      "Get parents error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load parents.",
    });
  }
};

export const getParentByIdController = async (
  req,
  res
) => {
  try {
    const parent = await getParentById(
      req.auth,
      req.params.parentId
    );
    console.log("Parent ID:", req.params.parentId);
    console.log("User Info:", req.user);
    console.log("Parent fetched:", parent);
    return res.status(200).json({
      success: true,
      data: parent,
    });
  } catch (error) {
    console.error(
      "Get parent error:",
      error
    );

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to load parent.",
    });
  }
};

export const deleteParentController = async (
  req,
  res
) => {
  try {
    await deleteParent(
      req.user,
      req.params.parentId
    );

    return res.status(200).json({
      success: true,
      message: "Parent deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete parent error:",
      error
    );

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete parent.",
    });
  }
};



// export const getParents = async (req, res) => {
//   try {
//     const db = getDb();

//     const parents = await db
//       .collection("parents")
//       .find({
//         school_id: req.auth.school_id
//       })
//       .sort({
//         created_at: -1
//       })
//       .toArray();

//     return res.status(200).json({
//       success: true,
//       data: parents
//     });

//   } catch (error) {
//     console.error(
//       "Get parents error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to get parents"
//     });
//   }
// };

// export const getParent = async (req, res) => {
//   try {
//     const db = getDb();

//     const { parent_id } = req.params;

//     const parent = await db
//       .collection("parents")
//       .findOne({
//         school_id: req.auth.school_id,
//         parent_id: parent_id
//       });

//     if (!parent) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: parent
//     });

//   } catch (error) {
//     console.error(
//       "Get parent error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to get parent"
//     });
//   }
// };

// export const updateParent = async (req, res) => {
//   try {
//     const db = getDb();

//     const { parent_id } = req.params;

//     const {
//       name,
//       email,
//       phone,
//       occupation,
//       address,
//       relationship
//     } = req.body;

//     const updateData = {
//       updated_at: new Date()
//     };

//     if (name !== undefined) {
//       updateData.name = name.trim();
//     }

//     if (email !== undefined) {
//       updateData.email =
//         email.trim().toLowerCase();
//     }

//     if (phone !== undefined) {
//       updateData.phone = phone.trim();
//     }

//     if (occupation !== undefined) {
//       updateData.occupation =
//         occupation.trim();
//     }

//     if (address !== undefined) {
//       updateData.address =
//         address.trim();
//     }

//     if (relationship !== undefined) {
//       updateData.relationship =
//         relationship.trim();
//     }

//     const result = await db
//       .collection("parents")
//       .findOneAndUpdate(
//         {
//           school_id: req.auth.school_id,
//           parent_id: parent_id
//         },
//         {
//           $set: updateData
//         },
//         {
//           returnDocument: "after"
//         }
//       );

//     if (!result) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Parent updated successfully",
//       data: result
//     });

//   } catch (error) {
//     console.error(
//       "Update parent error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update parent"
//     });
//   }
// };

// export const deleteParent = async (req, res) => {
//   try {
//     const db = getDb();

//     const { parent_id } = req.params;

//     const result = await db
//       .collection("parents")
//       .deleteOne({
//         school_id: req.auth.school_id,
//         parent_id: parent_id
//       });

//     if (result.deletedCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Parent deleted successfully"
//     });

//   } catch (error) {
//     console.error(
//       "Delete parent error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to delete parent"
//     });
//   }
// };

// export const assignStudentToParent = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const { parent_id } = req.params;

//     const {
//       student_id
//     } = req.body;

//     if (!student_id) {
//       return res.status(400).json({
//         success: false,
//         message: "student_id is required"
//       });
//     }

//     const student = await db
//       .collection("students")
//       .findOne({
//         school_id: req.auth.school_id,
//         student_id
//       });

//     if (!student) {
//       return res.status(404).json({
//         success: false,
//         message: "Student not found"
//       });
//     }

//     const parent = await db
//       .collection("parents")
//       .findOne({
//         school_id: req.auth.school_id,
//         parent_id: parent_id
//       });

//     if (!parent) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent not found"
//       });
//     }

//     await db
//       .collection("parents")
//       .updateOne(
//         {
//           school_id: req.auth.school_id,
//           parent_id: parent_id
//         },
//         {
//           $addToSet: {
//             student_ids: student_id
//           },
//           $set: {
//             updated_at: new Date()
//           }
//         }
//       );

//     return res.status(200).json({
//       success: true,
//       message:
//         "Student assigned to parent successfully"
//     });

//   } catch (error) {
//     console.error(
//       "Assign student to parent error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to assign student"
//     });
//   }
// };

// export const removeStudentFromParent = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const { parent_id, student_id } =
//       req.params;

//     const result = await db
//       .collection("parents")
//       .updateOne(
//         {
//           school_id: req.auth.school_id,
//           parent_id: parent_id
//         },
//         {
//           $pull: {
//             student_ids: student_id
//           },
//           $set: {
//             updated_at: new Date()
//           }
//         }
//       );

//     if (result.matchedCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent not found"
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         "Student removed from parent successfully"
//     });

//   } catch (error) {
//     console.error(
//       "Remove student error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to remove student"
//     });
//   }
// };

// export const getMyChildren = async (
//   req,
//   res
// ) => {
//   try {
//     const db = getDb();

//     const parent = await db
//       .collection("parents")
//       .findOne({
//         school_id: req.auth.school_id,
//         user_id: req.auth.user_id
//       });

//     if (!parent) {
//       return res.status(404).json({
//         success: false,
//         message: "Parent profile not found"
//       });
//     }

//     const students = await db
//       .collection("students")
//       .find({
//         school_id: req.auth.school_id,
//         student_id: {
//           $in: parent.student_ids || []
//         }
//       })
//       .toArray();

//     return res.status(200).json({
//       success: true,
//       data: students
//     });

//   } catch (error) {
//     console.error(
//       "Get my children error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to get children"
//     });
//   }
// };

