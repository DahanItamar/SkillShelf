import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { LoginManager } from "react-native-fbsdk-next";

export async function signInWithGoogle() {
  return GoogleSignin.signIn();
}

export async function signInWithFacebook() {
  return LoginManager.logInWithPermissions(["public_profile", "email"]);
}
