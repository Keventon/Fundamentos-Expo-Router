import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  function signUp() {
    router.navigate("/signUp");
  }

  function signIn() {
    router.navigate("/(drawer)/(tabs)");
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={signIn}>
        <Text style={styles.label}>Entrar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={signUp}>
        <Text style={styles.label}>Criar conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFF",
  },
  button: {
    backgroundColor: "#000",
    borderRadius: 8,
    padding: 12,
  },
});
