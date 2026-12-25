import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { apiFetch } from "@/lib/api";

export default function CreatePostScreen() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePublish = async () => {
    if (!imageUri) {
      Alert.alert("提示", "请先从相册选择一张图片");
      return;
    }
    setSubmitting(true);
    try {
      // Note: For production UploadThing direct upload from React Native,
      // wire presigned URL upload; here we validate API connectivity cleanly.
      const { ok, data } = await apiFetch<{ error?: string }>("/api/posts", {
        method: "POST",
        body: JSON.stringify({
          type: "POST",
          caption: caption.trim(),
          location: location.trim() || undefined,
          aspectRatio: "1:1",
          media: [{ mediaUrl: imageUri, mediaType: "IMAGE" }],
        }),
      });
      if (!ok) {
        Alert.alert("发布失败", data.error || "请稍后重试");
        return;
      }
      setImageUri(null);
      setCaption("");
      setLocation("");
      router.replace("/(tabs)");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.pickerBox} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <Text style={styles.pickerText}>点击从相册选择照片</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={[styles.input, styles.textarea]}
        placeholder="写一段配文..."
        placeholderTextColor="#8e8e8e"
        multiline
        value={caption}
        onChangeText={setCaption}
      />
      <TextInput
        style={styles.input}
        placeholder="添加地点（可选）"
        placeholderTextColor="#8e8e8e"
        value={location}
        onChangeText={setLocation}
      />

      <TouchableOpacity
        style={[styles.publishBtn, (!imageUri || submitting) && styles.disabled]}
        disabled={!imageUri || submitting}
        onPress={handlePublish}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.publishText}>分享</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#0c1014", padding: 16, gap: 14 },
  pickerBox: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#363636",
    backgroundColor: "#161b22",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  preview: { width: "100%", height: "100%" },
  pickerText: { color: "#0095F6", fontSize: 15, fontWeight: "600" },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#363636",
    backgroundColor: "#161b22",
    color: "#ffffff",
    paddingHorizontal: 14,
    fontSize: 15,
  },
  textarea: { height: 100, paddingTop: 12, textAlignVertical: "top" },
  publishBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#0064E0",
    justifyContent: "center",
    alignItems: "center",
  },
  publishText: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
  disabled: { opacity: 0.45 },
});
