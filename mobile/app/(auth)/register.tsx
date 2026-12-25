import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Link } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [sendingCode, setSendingCode] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSendCode = async () => {
    if (!email.trim()) {
      setError("请先输入电子邮箱");
      return;
    }
    setError("");
    setNotice("");
    setSendingCode(true);
    const { ok, data } = await apiFetch<{ error?: string }>("/api/auth/send-code", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), locale: "zh-CN" }),
    });
    setSendingCode(false);
    if (!ok) {
      setError(data.error || "发送验证码失败");
      return;
    }
    setNotice("验证码已发送至邮箱，10 分钟内有效");
    setCountdown(60);
  };

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);
    const res = await register({
      email: email.trim(),
      code: code.trim(),
      fullName: fullName.trim(),
      username: username.trim(),
      password,
    });
    if (!res.ok) setError(res.error || "注册失败");
    setSubmitting(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>创建新账户</Text>

      <TextInput
        style={styles.input}
        placeholder="电子邮箱"
        placeholderTextColor="#8e8e8e"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <View style={styles.codeRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="6 位邮箱验证码"
          placeholderTextColor="#8e8e8e"
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
        />
        <TouchableOpacity
          style={[styles.codeBtn, (sendingCode || countdown > 0) && styles.disabled]}
          disabled={sendingCode || countdown > 0}
          onPress={handleSendCode}
        >
          <Text style={styles.codeBtnText}>
            {sendingCode ? "发送中" : countdown > 0 ? `${countdown}s` : "获取验证码"}
          </Text>
        </TouchableOpacity>
      </View>

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="全名"
        placeholderTextColor="#8e8e8e"
        value={fullName}
        onChangeText={setFullName}
      />
      <TextInput
        style={styles.input}
        placeholder="用户名"
        placeholderTextColor="#8e8e8e"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="密码（至少 6 位）"
        placeholderTextColor="#8e8e8e"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.primaryBtn, submitting && styles.disabled]}
        disabled={submitting}
        onPress={handleSubmit}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryBtnText}>注册</Text>
        )}
      </TouchableOpacity>

      <Link href="/(auth)/login" asChild>
        <TouchableOpacity style={styles.backBtn}>
          <Text style={styles.backBtnText}>已有账户？返回登录</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#0c1014",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
    gap: 12,
  },
  title: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#363636",
    backgroundColor: "#161b22",
    color: "#ffffff",
    paddingHorizontal: 14,
    fontSize: 15,
  },
  codeRow: { flexDirection: "row", gap: 8 },
  codeBtn: {
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#262626",
    justifyContent: "center",
    alignItems: "center",
  },
  codeBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "600" },
  notice: { color: "#0095F6", fontSize: 12 },
  error: { color: "#ff4d4f", fontSize: 13, textAlign: "center" },
  primaryBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#0064E0",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  primaryBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
  disabled: { opacity: 0.5 },
  backBtn: { alignItems: "center", marginTop: 14 },
  backBtnText: { color: "#0095F6", fontSize: 14, fontWeight: "600" },
});
