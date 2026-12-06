// SERVICE – connects to Firebase with anonymous sign-in (Lesson 13),
// so the user can use Firestore without creating an account.

import { signInAnonymously } from "firebase/auth";
import { auth } from "../firebaseConfig";

export async function connectToCloud() {
  await signInAnonymously(auth);
}
