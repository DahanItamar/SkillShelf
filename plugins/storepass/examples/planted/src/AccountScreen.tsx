import { Button, View } from "react-native";
import { signOut } from "./auth";

export function AccountScreen() {
  return (
    <View>
      <Button title="Sign out" onPress={signOut} />
    </View>
  );
}
