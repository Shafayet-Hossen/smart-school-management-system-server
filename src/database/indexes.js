import { getDb } from "./mongodb.js";

/**
 * Create or synchronize a MongoDB index.
 *
 * If an index with the same name already exists but has
 * different options, it will be dropped and recreated.
 */
const ensureIndex = async (collection, keys, options) => {
  const indexName = options.name;

  const existingIndexes = await collection
    .listIndexes()
    .toArray();

  const existingIndex = existingIndexes.find(
    (index) => index.name === indexName
  );

  if (!existingIndex) {
    await collection.createIndex(keys, options);

    console.log(
      `Created index: ${collection.collectionName}.${indexName}`
    );

    return;
  }

  const existingKeys = JSON.stringify(
    existingIndex.key
  );

  const requestedKeys = JSON.stringify(keys);

  const existingUnique =
    existingIndex.unique === true;

  const requestedUnique =
    options.unique === true;

  const existingSparse =
    existingIndex.sparse === true;

  const requestedSparse =
    options.sparse === true;

  const sameDefinition =
    existingKeys === requestedKeys &&
    existingUnique === requestedUnique &&
    existingSparse === requestedSparse;

  if (sameDefinition) {
    return;
  }

  console.log(
    `Updating conflicting index: ${collection.collectionName}.${indexName}`
  );

  await collection.dropIndex(indexName);

  await collection.createIndex(keys, options);

  console.log(
    `Recreated index: ${collection.collectionName}.${indexName}`
  );
};

/**
 * Initialize all application indexes.
 */
export const initializeIndexes = async () => {
  const db = getDb();

  console.log("Initializing MongoDB indexes...");

  /*
   * =====================================================
   * SCHOOLS
   * =====================================================
   */

  const schools = db.collection("schools");

  await ensureIndex(
    schools,
    { school_id: 1 },
    {
      name: "school_id_unique",
      unique: true,
    }
  );

  // await ensureIndex(
  //   schools,
  //   { domain_code: 1 },
  //   {
  //     name: "school_domain_code_unique",
  //     unique: true,
  //     sparse: true,
  //   }
  // );

  /*
   * =====================================================
   * USERS
   * =====================================================
   */

  const users = db.collection("users");

  await ensureIndex(
    users,
    { user_id: 1 },
    {
      name: "user_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    users,
    { firebase_uid: 1 },
    {
      name: "firebase_uid_unique",
      unique: true,
      sparse: true,
    }
  );

  await ensureIndex(
    users,
    {
      school_id: 1,
      email: 1,
    },
    {
      name: "user_school_email_unique",
      unique: true,
      sparse: true,
    }
  );

  await ensureIndex(
    users,
    {
      school_id: 1,
      role: 1,
    },
    {
      name: "user_school_role",
    }
  );

  /*
   * =====================================================
   * SUBSCRIPTION PLANS
   * =====================================================
   */

  const subscriptionPlans =
    db.collection("subscription_plans");

  await ensureIndex(
    subscriptionPlans,
    { plan_id: 1 },
    {
      name: "subscription_plan_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    subscriptionPlans,
    { name: 1 },
    {
      name: "subscription_plan_name_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * SUBSCRIPTIONS
   * =====================================================
   */

  const subscriptions =
    db.collection("subscriptions");

  await ensureIndex(
    subscriptions,
    { subscription_id: 1 },
    {
      name: "subscription_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    subscriptions,
    {
      school_id: 1,
      status: 1,
    },
    {
      name: "subscription_school_status_unique",
      unique: true,
    }
  );

  // await ensureIndex(
  //   subscriptions,
  //   { end_date: 1 },
  //   {
  //     name: "subscription_end_date",
  //   }
  // );

  /*
   * =====================================================
   * ACADEMIC CLASSES
   * =====================================================
   */

  const classes =
    db.collection("classes");

  // await ensureIndex(
  //   classes,
  //   { class_code: 1 },
  //   {
  //     name: "class_code_unique",
  //     unique: true,
  //   }
  // );

  await ensureIndex(
    classes,
    {
      school_id: 1,
      name: 1,
    },
    {
      name: "school_class_name_unique",
      unique: true,
    }
  );

  await ensureIndex(
    classes,
    {
      class_code: 1,
      school_id: 1,
    },
    {
      name: "class_code_school_id_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * SECTIONS
   * =====================================================
   */

  const sections =
    db.collection("sections");

  // await ensureIndex(
  //   sections,
  //   { section_code: 1 },
  //   {
  //     name: "section_code_unique",
  //     unique: true,
  //   }
  // );

  await ensureIndex(
    sections,
    {
      school_id: 1,
      class_code: 1,
      name: 1,
    },
    {
      name: "school_class_section_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * SUBJECTS
   * =====================================================
   */

  const subjects =
    db.collection("subjects");

  await ensureIndex(
    subjects,
    { subject_id: 1 },
    {
      name: "subject_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    subjects,
    {
      school_id: 1,
      class_id: 1,
      subject_name: 1,
    },
    {
      name: "school_class_subject_unique",
      unique: true,
    }
  );

  await ensureIndex(
    subjects,
    {
      school_id: 1,
      subject_code: 1,
    },
    {
      name: "school_code_unique",
      unique: true,
    }
  );
  await ensureIndex(
    subjects,
    {
      school_id: 1,
      subject_name: 1,
    },
    {
      name: "school_subject_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * STUDENTS
   * =====================================================
   */

  const students =
    db.collection("students");

  await ensureIndex(
    students,
    {
      student_id: 1,
      email: 1,
    },
    {
      name: "student_id_email_unique",
      unique: true,
    }
  );

  // await ensureIndex(
  //   students,
  //   {
  //     school_id: 1,
  //     roll_number: 1,
  //   },
  //   {
  //     name: "school_roll_number_unique",
  //     unique: true,
  //   }
  // );

  // await ensureIndex(
  //   students,
  //   {
  //     school_id: 1,
  //     class_id: 1,
  //     section_id: 1,
  //   },
  //   {
  //     name: "student_school_class_section",
  //     unique: true,
  //   }
  // );
  /*
     * =====================================================
     * STUDENTS
     * =====================================================
     */

  const studentsRequest =
    db.collection("student_requests");

  await ensureIndex(
    studentsRequest,
    {
      student_id: 1,
      email: 1,
    },
    {
      name: "studentsRequest_id_email_unique",
      unique: true,
    }
  );


  /*
   * =====================================================
   * CLASS_SUBJECTS
   * =====================================================
   */

  const class_subjects =
    db.collection("class_subjects");

  await ensureIndex(
    class_subjects,
    {
      school_id: 1,
      class_id: 1,
      subject_id: 1
    },
    {
      name: "school_class_subject_id_unique",
      unique: true,
    }
  );

  // await ensureIndex(
  //   class_subjects,
  //   { 
  //     school_id: 1,
  //     teacher_id: 1,
  //   },
  //   {
  //     name: "class_subjects_school_teacher_index",
  //   }
  // );

  /*
   * =====================================================
   * TEACHERS
   * =====================================================
   */

  const teachers =
    db.collection("teachers");

  await ensureIndex(
    teachers,
    { teacher_id: 1 },
    {
      name: "teacher_id_unique",
      unique: true,
    }
  );

  // await ensureIndex(
  //   teachers,
  //   {
  //     school_id: 1,
  //     user_id: 1,
  //   },
  //   {
  //     name: "teacher_school_user_unique",
  //     unique: true,
  //   }
  // );

  await ensureIndex(
    teachers,
    {
      school_id: 1,
      teacher_id: 1,
    },
    {
      name: "teachers_school_teacher_unique",
      unique: true,
    }
  );

  await ensureIndex(
    teachers,
    {
      school_id: 1,
      email: 1,
    },
    {
      name: "teacher_school_email_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * PARENTS
   * =====================================================
   */

  const parents =
    db.collection("parents");

  await ensureIndex(
    parents,
    { parent_id: 1 },
    {
      name: "parent_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    parents,
    {
      school_id: 1,
      user_id: 1,
    },
    {
      name: "parent_school_user_unique",
      unique: true,
    }
  );

  await ensureIndex(
    parents,
    {
      school_id: 1,
      parent_id: 1,
    },
    {
      name: "parent_school_parent_unique",
      unique: true,
    }
  );

  await ensureIndex(
    parents,
    {
      school_id: 1,
      firebase_uid: 1,
    },
    {
      unique: true,
      sparse: true,
      name: "parents_school_firebase_uid"
    }
  );

  // await ensureIndex(
  //   parents,
  //   {
  //     school_id: 1,
  //     email: 1,
  //   },
  //   {
  //     unique: true,
  //     sparse: true,
  //     name: parents_school_email_unique,
  //   },
  // );

  /*
     * =====================================================
     * PARENTS Request
     * =====================================================
     */

  const parentRequest =
    db.collection("parent_school_requests");

  await ensureIndex(
    parentRequest,
    { parent_request_id: 1 },
    {
      name: "parent_request_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * EXAMS
   * =====================================================
   */

  const exams =
    db.collection("exams");

  await ensureIndex(
    exams,
    { exam_id: 1 },
    {
      name: "exam_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    exams,
    {
      school_id: 1,
      subject_id: 1,
      exam_date: 1,
    },
    {
      name: "exams_school_subject_date_index",
    }
  );

  await ensureIndex(
    exams,
    {
      school_id: 1,
      teacher_id: 1,
    },
    {
      name: "exams_school_teacher_index",
    }
  );
  await ensureIndex(
    exams,
    {
      school_id: 1,
      class_id: 1,
    },
    {
      name: "exams_school_class_index",
    }
  );
  /*
   * =====================================================
   * RESULTS
   * =====================================================
   */

  const results =
    db.collection("results");

  await ensureIndex(
    results,
    { result_id: 1 },
    {
      name: "result_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    results,
    {
      school_id: 1,
      student_id: 1,
      exam_id: 1,
      subject_id: 1,
    },
    {
      name: "result_student_exam_subject_unique",
      unique: true,
    }
  );

  await ensureIndex(
    results,
    {
      school_id: 1,
      exam_id: 1,
      student_id: 1,
    },
    {
      name: "school_exam_student_result_unique",
      unique: true,
    }
  );
  await ensureIndex(
    results,
    {
      school_id: 1,
      student_id: 1,
    },
    {
      name: "school_student_result_unique",
      unique: true,
    }
  );
  await ensureIndex(
    results,
    {
      school_id: 1,
      exam_id: 1,
    },
    {
      name: "school_exam_result_unique",
      unique: true,
    }
  );
  /*
   * =====================================================
   * ATTENDANCE
   * =====================================================
   */

  const attendance =
    db.collection("attendance");

  await ensureIndex(
    attendance,
    { attendance_id: 1 },
    {
      name: "attendance_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    attendance,
    {
      school_id: 1,
      student_id: 1,
      date: -1,
    },
    {
      name: "student_student_attendance_date",
    }
  );
  await ensureIndex(
    attendance,
    {
      school_id: 1,
      class_id: 1,
      date: -1,
    },
    {
      name: "attendance_school_class_date",
    }
  );
  await ensureIndex(
    attendance,
    {
      school_id: 1,
      student_id: 1,
      date: 1,
      subject_id: 1
    },
    {
      name: "student_school_attendance_date_unique",
      unique: true,
    }
  );

  await ensureIndex(
    attendance,
    {
      school_id: 1,
      student_id: 1,
      date: 1,
      session_id: 1
    },
    {
      name: "student_school_session_unique",
      unique: true,
    }
  );
  /*
     * =====================================================
     * ASSIGNMENTS
     * =====================================================
     */

  const assignment =
    db.collection("assignments");

  await ensureIndex(
    assignment,
    { assignment_id: 1 },
    {
      name: "assignment_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    assignment,
    {
      school_id: 1,
      assignment_id: 1,
    },
    {
      name: "school_assignment_unique",
      unique: true,
    }
  );

  await ensureIndex(
    assignment,
    {
      school_id: 1,
      class_id: 1,
    },
    {
      name: "school_class_assignment_unique",
      unique: true,
    }
  );

  await ensureIndex(
    assignment,
    {
      school_id: 1,
      teacher_id: 1,
    },
    {
      name: "assignment_school_teacher_unique",
      unique: true,
    }
  );

  await ensureIndex(
    assignment,
    {
      school_id: 1,
      class_id: 1,
      due_date: 1
    },
    {
      name: "assignment_school_class_date_unique",
      unique: true,
    }
  );

  // Assignment Submission---------------------------

  const assignmentSubmission =
    db.collection("assignment_submissions");

  await ensureIndex(
    assignmentSubmission,
    {
      school_id: 1,
      submission_id: 1
    },
    {
      name: "assignment_submission_school_submission_unique",
      unique: true,
    }
  );

  await ensureIndex(
    assignmentSubmission,
    {
      school_id: 1,
      assignment_id: 1,
      student_id: 1
    },
    {
      name: "assignment_submission_school_assignment_student_unique",
      unique: true,
    }
  );

  /*
   * =====================================================
   * FEES
   * =====================================================
   */

  const fees =
    db.collection("fees");

  await ensureIndex(
    fees,
    { fee_id: 1 },
    {
      name: "fee_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    fees,
    {
      school_id: 1,
      student_id: 1,
    },
    {
      name: "fee_school_student",
    }
  );

  /*
   * =====================================================
   * PREDICTIVE PERFORMANCE
   * =====================================================
   */

  const performance =
    db.collection("predictive_performance");

  await ensureIndex(
    performance,
    { prediction_id: 1 },
    {
      name: "prediction_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    performance,
    {
      school_id: 1,
      student_id: 1,
    },
    {
      name: "prediction_school_student",
    }
  );

  /*
   * =====================================================
   * AI CHAT LOGS
   * =====================================================
   */

  const aiChatLogs =
    db.collection("ai_chat_logs");

  await ensureIndex(
    aiChatLogs,
    { chat_id: 1 },
    {
      name: "chat_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    aiChatLogs,
    {
      school_id: 1,
      user_id: 1,
      created_at: -1,
    },
    {
      name: "ai_chat_school_user_date",
    }
  );

  /*
   * =====================================================
   * MESSAGES
   * =====================================================
   */

  const messages =
    db.collection("messages");

  await ensureIndex(
    messages,
    { message_id: 1 },
    {
      name: "message_id_unique",
      unique: true,
    }
  );

  await ensureIndex(
    messages,
    {
      school_id: 1,
      sender_id: 1,
      receiver_id: 1,
      created_at: -1,
    },
    {
      name: "message_conversation",
    }
  );

  /*
 * =====================================================
 * Notification
 * =====================================================
 */

  const notifications =
    db.collection("notifications");

  await ensureIndex(
    notifications,
    {
      school_id: 1,
      user_id: 1,
      created_at: -1
    },
    {
      name: "notifications_school_user_created_unique",
      unique: true,
    }
  );

  await ensureIndex(
    notifications,
    {
      school_id: 1,
      user_id: 1,
      is_read: 1
    },
    {
      name: "notifications_school_user_read_unique",
      unique: true,
    }
  );
  await ensureIndex(
    notifications,
    {
      school_id: 1,
      student_id: 1,
      created_at: -1
    },
    {
      name: "notifications_school_student_created_unique",
      unique: true,
    }
  );


  console.log(
    "MongoDB indexes initialized successfully"
  );
};
