import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";

export const LoginScreen = () => {
  const { login } = useAuth();
  const { theme } = useAppTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      await login(email, password);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Login failed",
        text2: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.root}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Driver access</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Authenticate to begin route sharing, background GPS, and live dispatch updates.</Text>
        </View>
        <Card>
          <TextField label="Driver email" onChangeText={setEmail} value={email} />
          <TextField label="Password" onChangeText={setPassword} secureTextEntry value={password} />
          <PrimaryButton label="Login" loading={loading} onPress={submit} />
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    gap: 24,
  },
  header: {
    gap: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
});
