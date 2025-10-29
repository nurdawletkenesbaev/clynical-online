const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

exports.deleteUserFromAuth = functions.https.onCall(async (data, context) => {
  const { uid } = data;
  try {
    await admin.auth().deleteUser(uid);
    return { success: true, message: "Foydalanuvchi Authentication'dan o‘chirildi" };
  } catch (error) {
    console.error("Auth o‘chirishda xatolik:", error);
    throw new functions.https.HttpsError("internal", error.message);
  }
});
