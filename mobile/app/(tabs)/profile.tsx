import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface ProfileData {
  username: string;
  fullName: string;
  bio: string | null;
  avatarUrl: string;
  postCount: number;
  followerCount: number;
  followingCount: number;
}

interface GridPost {
  id: string;
  media: Array<{ mediaUrl: string }>;
}

const TILE_SIZE = Dimensions.get("window").width / 3;

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [posts, setPosts] = useState<GridPost[]>([]);

  const loadProfile = useCallback(async () => {
    if (!user?.username) return;
    const { ok, data } = await apiFetch<{ profile?: ProfileData; posts?: GridPost[] }>(
      `/api/users/${encodeURIComponent(user.username)}`
    );
    if (ok) {
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.posts)) setPosts(data.posts);
    }
  }, [user?.username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const avatarUri = resolveMediaUrl(profile?.avatarUrl || user?.avatarUrl);

  return (
    <FlatList
      style={styles.container}
      data={posts}
      numColumns={3}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.topRow}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]} />
            )}
            <View style={styles.stats}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile?.postCount ?? 0}</Text>
                <Text style={styles.statLabel}>帖子</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile?.followerCount ?? 0}</Text>
                <Text style={styles.statLabel}>粉丝</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile?.followingCount ?? 0}</Text>
                <Text style={styles.statLabel}>关注</Text>
              </View>
            </View>
          </View>

          <Text style={styles.fullName}>{profile?.fullName || user?.fullName}</Text>
          {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}

          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>退出登录</Text>
          </TouchableOpacity>
        </View>
      }
      renderItem={({ item }) => {
        const uri = resolveMediaUrl(item.media[0]?.mediaUrl);
        return uri ? (
          <Image source={{ uri }} style={styles.tile} />
        ) : (
          <View style={[styles.tile, { backgroundColor: "#161b22" }]} />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0c1014" },
  header: { padding: 16, borderBottomWidth: 0.5, borderBottomColor: "#262626" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  avatar: { width: 82, height: 82, borderRadius: 41 },
  avatarPlaceholder: { backgroundColor: "#262626" },
  stats: { flexDirection: "row", gap: 24, marginRight: 10 },
  statItem: { alignItems: "center" },
  statNum: { color: "#ffffff", fontSize: 17, fontWeight: "700" },
  statLabel: { color: "#8e8e8e", fontSize: 13, marginTop: 2 },
  fullName: { color: "#ffffff", fontSize: 15, fontWeight: "600", marginTop: 12 },
  bio: { color: "#d4d4d4", fontSize: 14, marginTop: 4, lineHeight: 20 },
  logoutBtn: {
    marginTop: 16,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#262626",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: { color: "#ffffff", fontSize: 14, fontWeight: "600" },
  tile: { width: TILE_SIZE, height: TILE_SIZE, borderWidth: 0.5, borderColor: "#0c1014" },
});
