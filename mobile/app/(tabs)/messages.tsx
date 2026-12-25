import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface ConversationItem {
  id: string;
  title?: string | null;
  participants: Array<{ id: string; username: string; fullName: string }>;
  lastMessage?: { content: string | null } | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string | null;
}

export default function MessagesScreen() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadConversations = useCallback(async () => {
    setRefreshing(true);
    const { ok, data } = await apiFetch<{ conversations?: ConversationItem[] }>(
      "/api/conversations"
    );
    if (ok && Array.isArray(data.conversations)) {
      setConversations(data.conversations);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const openChat = async (convId: string) => {
    setActiveId(convId);
    const { ok, data } = await apiFetch<{ messages?: ChatMessage[] }>(
      `/api/conversations/${convId}/messages`
    );
    if (ok && Array.isArray(data.messages)) {
      setMessages(data.messages);
    }
  };

  const handleSend = async () => {
    if (!activeId || !draft.trim()) return;
    const content = draft.trim();
    setDraft("");
    const { ok, data } = await apiFetch<{ message?: ChatMessage }>(
      `/api/conversations/${activeId}/messages`,
      {
        method: "POST",
        body: JSON.stringify({ content, messageType: "TEXT" }),
      }
    );
    if (ok && data.message) {
      setMessages((prev) => [...prev, data.message!]);
    }
  };

  if (activeId) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBar} onPress={() => setActiveId(null)}>
          <Text style={styles.backText}>← 返回私信列表</Text>
        </TouchableOpacity>
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 14, gap: 8 }}
          renderItem={({ item }) => {
            const isMine = item.senderId === user?.id;
            return (
              <View style={[styles.bubble, isMine ? styles.myBubble : styles.otherBubble]}>
                <Text style={styles.bubbleText}>{item.content || "[媒体消息]"}</Text>
              </View>
            );
          }}
        />
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="发消息..."
            placeholderTextColor="#8e8e8e"
            value={draft}
            onChangeText={setDraft}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Text style={styles.sendText}>发送</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={conversations}
      keyExtractor={(c) => c.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadConversations} tintColor="#fff" />
      }
      ListEmptyComponent={
        !refreshing ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>暂无私信会话</Text>
          </View>
        ) : null
      }
      renderItem={({ item }) => {
        const peer = item.participants.find((p) => p.id !== user?.id) || item.participants[0];
        return (
          <TouchableOpacity style={styles.row} onPress={() => openChat(item.id)}>
            <View style={styles.avatarPlaceholder} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.title || peer?.username || "私信"}</Text>
              <Text style={styles.preview} numberOfLines={1}>
                {item.lastMessage?.content || "点击查看消息"}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0c1014" },
  empty: { paddingTop: 120, alignItems: "center" },
  emptyText: { color: "#8e8e8e", fontSize: 15 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 0.5, borderBottomColor: "#262626" },
  avatarPlaceholder: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#262626" },
  name: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
  preview: { color: "#8e8e8e", fontSize: 13, marginTop: 2 },
  backBar: { padding: 14, borderBottomWidth: 0.5, borderBottomColor: "#262626" },
  backText: { color: "#0095F6", fontSize: 14, fontWeight: "600" },
  bubble: { maxWidth: "78%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  myBubble: { alignSelf: "flex-end", backgroundColor: "#3797f0" },
  otherBubble: { alignSelf: "flex-start", backgroundColor: "#262626" },
  bubbleText: { color: "#ffffff", fontSize: 14 },
  composer: { flexDirection: "row", gap: 8, padding: 10, borderTopWidth: 0.5, borderTopColor: "#262626" },
  input: { flex: 1, height: 42, borderRadius: 21, borderWidth: 1, borderColor: "#363636", color: "#fff", paddingHorizontal: 14 },
  sendBtn: { justifyContent: "center", paddingHorizontal: 14 },
  sendText: { color: "#0095F6", fontWeight: "600", fontSize: 15 },
});
