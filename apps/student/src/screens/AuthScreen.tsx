import { validateAuthForm } from "@campus-shuttle/domain";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";

export const AuthScreen = () => {
  const { login, register } = useAuth();
  const { theme } = useAppTheme();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<"fullName" | "email" | "password", string>>>({});

  const submit = async () => {
    const validation = validateAuthForm({
      email: form.email,
      password: form.password,
      fullName: form.fullName,
      isRegistering,
    });

    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    try {
      setLoading(true);
      if (isRegistering) {
        await register(form);
        Toast.show({ type: "success", text1: "Account created", text2: "Welcome onboard." });
      } else {
        await login(form.email, form.password);
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: isRegistering ? "Registration failed" : "Login failed",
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
          <Text style={[styles.title, { color: theme.colors.text }]}>Campus Shuttle Tracker</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Track university shuttles in realtime, with route ETAs and arrival alerts.</Text>
        </View>

        <Card>
          <View style={styles.toggleRow}>
            <Pressable onPress={() => setIsRegistering(false)} style={[styles.toggle, !isRegistering && { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={[styles.toggleText, { color: !isRegistering ? theme.colors.primary : theme.colors.textMuted }]}>Login</Text>
            </Pressable>
            <Pressable onPress={() => setIsRegistering(true)} style={[styles.toggle, isRegistering && { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={[styles.toggleText, { color: isRegistering ? theme.colors.primary : theme.colors.textMuted }]}>Register</Text>
            </Pressable>
          </View>

          {isRegistering ? (
            <TextField
              autoCapitalize="words"
              error={errors.fullName}
              label="Full name"
              onChangeText={(fullName) => setForm((current) => ({ ...current, fullName }))}
              value={form.fullName}
            />
          ) : null}

          <TextField
            error={errors.email}
            label="University email"
            onChangeText={(email) => setForm((current) => ({ ...current, email }))}
            value={form.email}
          />
          <TextField
            error={errors.password}
            label="Password"
            onChangeText={(password) => setForm((current) => ({ ...current, password }))}
            secureTextEntry
            value={form.password}
          />
          <PrimaryButton label={isRegistering ? "Create account" : "Login"} loading={loading} onPress={submit} />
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
  toggleRow: {
    flexDirection: "row",
    backgroundColor: "#E8EEF9",
    borderRadius: 16,
    padding: 4,
  },
  toggle: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 12,
  },
  toggleText: {
    fontWeight: "700",
  },
});
