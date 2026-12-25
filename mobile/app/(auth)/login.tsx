import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Link } from "expo-router";
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!identifier.trim() || !password) return;
    setError("");
    setSubmitting(true);
    const res = await login(identifier.trim(), password);
    if (!res.ok) setError(res.error || "登录失败");
    setSubmitting(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.brand}>Instagram</Text>

        <TextInput
          style={styles.input}
          placeholder="用户名或电子邮箱"
          placeholderTextColor="#8e8e8e"
          autoCapitalize="none"
          value={identifier}
          onChangeText={setIdentifier}
        />
        <TextInput
          style={styles.input}
          placeholder="密码"
          placeholderTextColor="#8e8e8e"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.primaryBtn, submitting && styles.disabledBtn]}
          disabled={submitting}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryBtnText}>登录</Text>
          )}
        </TouchableOpacity>

        <Link href="/(auth)/register" asChild>
          <TouchableOpacity style={styles.outlineBtn}>
            <Text style={styles.outlineBtnText}>创建新账户</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0c1014",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: { gap: 12 },
  brand: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 28,
    letterSpacing: -0.5,
  },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#363636",
    backgroundColor: "#161b22",
    color: "#ffffff",
    paddingHorizontal: 16,
    fontSize: 15,
  },
  error: { color: "#ff4d4f", fontSize: 13, textAlign: "center" },
  primaryBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#0064E0",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  disabledBtn: { opacity: 0.55 },
  primaryBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
  outlineBtn: {
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#0095F6",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  outlineBtnText: { color: "#0095F6", fontSize: 15, fontWeight: "600" },
});
