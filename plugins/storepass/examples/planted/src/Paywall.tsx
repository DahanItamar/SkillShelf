import { Linking, Button, Text, View } from "react-native";

export function Paywall() {
  return (
    <View>
      <Text>Unlock unlimited recipes</Text>
      <Button title="Subscribe" onPress={() => Linking.openURL("https://pay.example.com/checkout?plan=pro")} />
    </View>
  );
}
