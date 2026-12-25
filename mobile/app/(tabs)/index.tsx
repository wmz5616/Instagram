import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface PostItem {
  id: string;
  caption: string | null;
  location: string | null;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  author: {
    id: string;
    username: string;
    avatarUrl: string;
  };
  media: Array<{
    id: string;
    mediaUrl: string;
    mediaType: "IMAGE" | "VIDEO";
  }>;
}

const SCREEN_W = Dimensions.get("window").width;

export default function HomeFeedScreen() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadPosts = useCallback(async () => {
    setRefreshing(true);
    const { ok, data } = await apiFetch<{ posts?: PostItem[] }>("/api/posts");
    if (ok && Array.isArray(data.posts)) {
      setPosts(data.posts);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const toggleLike = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likeCount: Math.max(0, p.likeCount + (p.isLiked ? -1 : 1)),
            }
          : p
      )
    );
    await apiFetch(`/api/posts/${postId}/like`, { method: "POST" });
  };

  const toggleBookmark = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p))
    );
    await apiFetch(`/api/posts/${postId}/bookmark`, { method: "POST" });
  };

  return (
    <FlatList
      style={styles.list}
      data={posts}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadPosts} tintColor="#fff" />
      }
      ListEmptyComponent={
        !refreshing ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>暂无动态</Text>
            <Text style={styles.emptyDesc}>发布第一条帖子或关注创作者开始体验</Text>
          </View>
        ) : null
      }
      renderItem={({ item }) => {
        const firstMedia = item.media[0];
        const avatarUri = resolveMediaUrl(item.author.avatarUrl);
        return (
          <View style={styles.card}>
            <View style={styles.header}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]} />
              )}
              <View>
                <Text style={styles.username}>{item.author.username}</Text>
                {item.location ? <Text style={styles.location}>{item.location}</Text> : null}
              </View>
            </View>

            {firstMedia ? (
              <Image
                source={{ uri: resolveMediaUrl(firstMedia.mediaUrl) }}
                style={styles.media}
                resizeMode="cover"
              />
            ) : null}

            <View style={styles.actions}>
              <View style={styles.leftActions}>
                <TouchableOpacity onPress={() => toggleLike(item.id)}>
                  <Ionicons
                    name={item.isLiked ? "heart" : "heart-outline"}
                    size={26}
                    color={item.isLiked ? "#ff3040" : "#ffffff"}
                  />
                </TouchableOpacity>
                <Ionicons name="chatbubble-outline" size={24} color="#ffffff" />
              </View>
              <TouchableOpacity onPress={() => toggleBookmark(item.id)}>
                <Ionicons
                  name={item.isBookmarked ? "bookmark" : "bookmark-outline"}
                  size={24}
                  color="#ffffff"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.meta}>
              <Text style={styles.likes}>{item.likeCount} 次赞</Text>
              {item.caption ? (
                <Text style={styles.caption}>
                  <Text style={styles.username}>{item.author.username} </Text>
                  {item.caption}
                </Text>
              ) : null}
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#0c1014" },
  empty: { paddingTop: 120, alignItems: "center", paddingHorizontal: 24 },
  emptyTitle: { color: "#ffffff", fontSize: 18, fontWeight: "700", marginBottom: 6 },
  emptyDesc: { color: "#8e8e8e", fontSize: 14, textAlign: "center" },
  card: { marginBottom: 20, borderBottomWidth: 0.5, borderBottomColor: "#262626", paddingBottom: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  avatarPlaceholder: { backgroundColor: "#262626" },
  username: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  location: { color: "#8e8e8e", fontSize: 12 },
  media: { width: SCREEN_W, height: SCREEN_W, backgroundColor: "#161b22" },
  actions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingTop: 10 },
  leftActions: { flexDirection: "row", gap: 16, alignItems: "center" },
  meta: { paddingHorizontal: 14, paddingTop: 8, gap: 4 },
  likes: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  caption: { color: "#f5f5f5", fontSize: 14, lineHeight: 20 },
});
