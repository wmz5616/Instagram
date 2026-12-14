export interface UserSettingsData {
  pushLikes?: boolean;
  pushComments?: boolean;
  pushFollows?: boolean;
  pushMessages?: boolean;
  pushLiveAndReels?: boolean;
  emailFeedback?: boolean;
  emailReminders?: boolean;
  emailProduct?: boolean;
  emailNews?: boolean;
  allowMessagesFrom?: "everyone" | "followers" | "none";
  allowStoryRepliesFrom?: "everyone" | "followers" | "none";
  allowTagsFrom?: "everyone" | "following" | "none";
  allowMentionsFrom?: "everyone" | "following" | "none";
  allowCommentsFrom?: "everyone" | "following" | "followers" | "none";
  allowStorySharing?: boolean;
  allowPostResharing?: boolean;
  hideOffensiveComments?: boolean;
  customHiddenWords?: string;
  sensitiveContentLevel?: "more" | "standard" | "less";
  saveStoryToArchive?: boolean;
  saveLiveToArchive?: boolean;
  allowDownloads?: boolean;
  alwaysShowCaptions?: boolean;
  reduceMotion?: boolean;
  accountType?: "personal" | "creator" | "business";
  hiddenStoryUserIds?: string[];
  shareLocation?: boolean;
  restrictedUserIds?: string[];
  mutedUsers?: Record<string, { posts?: boolean; stories?: boolean }>;
  advancedCommentFiltering?: boolean;
  hideOffensiveMessageRequests?: boolean;
  hideCustomWordsComments?: boolean;
  hideCustomWordsMessages?: boolean;
  browserLinkHistory?: boolean;
  creatorSubscriptionAlerts?: boolean;
  dailyTimeLimitMin?: number;
  sleepModeEnabled?: boolean;
  personalizedAds?: boolean;
  offMetaActivity?: boolean;
  supportTickets?: Array<{ id: string; text: string; createdAt: string; status: string }>;
  helpRating?: number;
  lastDataExportAt?: string;
  qrTheme?: number;
  activeNote?: {
    text: string;
    audience: "mutual_followers" | "close_friends";
    createdAt: string;
    expiresAt: string;
  } | null;
  acceptedConversationIds?: string[];
  hiddenConversationIds?: string[];
  [key: string]: unknown;
}

export interface UserNoteDTO {
  user: UserSummary;
  text: string;
  audience: "mutual_followers" | "close_friends";
  createdAt: string;
  expiresAt: string;
}

export interface UserSummary {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
  isFollowing?: boolean;
  hasActiveStory?: boolean;
  hasUnreadStory?: boolean;
  bio?: string | null;
  website?: string | null;
  isPrivate?: boolean;
  themePreference?: string;
  languagePreference?: string;
  showThreadsBadge?: boolean;
  isAiProfile?: boolean;
  showAccountSuggestions?: boolean;
  hideLikeAndShareCounts?: boolean;
  settingsJson?: UserSettingsData | null;
}

export interface PostMediaDTO {
  id: string;
  mediaUrl: string;
  thumbnailUrl: string | null;
  mediaType: "IMAGE" | "VIDEO";
  filterCss: string | null;
  altText: string | null;
  width: number;
  height: number;
  durationSec: number | null;
  orderIndex: number;
}

export interface CommentDTO {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  author: UserSummary;
  likeCount: number;
  isLiked: boolean;
  replyCount: number;
  replies?: CommentDTO[];
}

export interface PostDTO {
  id: string;
  type: "POST" | "CAROUSEL" | "REEL";
  caption: string | null;
  location: string | null;
  aspectRatio: string;
  audioName: string | null;
  hideLikeCount: boolean;
  disableComments: boolean;
  createdAt: string;
  author: UserSummary;
  media: PostMediaDTO[];
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  previewComments: CommentDTO[];
  likedByPreview?: string[];
  likedByAvatars?: string[];
}

export interface StoryItemDTO {
  id: string;
  mediaUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  caption: string | null;
  bgGradient: string | null;
  createdAt: string;
  expiresAt: string;
  isViewed: boolean;
  isLiked: boolean;
  viewCount: number;
}

export interface StoryGroupDTO {
  user: UserSummary;
  hasUnread: boolean;
  stories: StoryItemDTO[];
}

export interface NotificationDTO {
  id: string;
  type: "LIKE" | "COMMENT" | "REPLY" | "COMMENT_LIKE" | "FOLLOW" | "STORY_LIKE" | "MENTION";
  isRead: boolean;
  createdAt: string;
  actor: UserSummary;
  post?: {
    id: string;
    thumbnailUrl: string;
  } | null;
  comment?: {
    id: string;
    content: string;
  } | null;
}

export interface MessageDTO {
  id: string;
  conversationId: string;
  senderId: string;
  content: string | null;
  mediaUrl: string | null;
  messageType: "TEXT" | "IMAGE" | "STICKER" | "POST_SHARE" | "STORY_REPLY" | "HEART";
  isLiked: boolean;
  createdAt: string;
  sender: UserSummary;
  sharedPost?: {
    id: string;
    caption: string | null;
    authorUsername: string;
    authorAvatar: string;
    thumbnailUrl: string;
  } | null;
}

export interface ConversationDTO {
  id: string;
  isGroup: boolean;
  title: string | null;
  updatedAt: string;
  otherUsers: UserSummary[];
  lastMessage: MessageDTO | null;
  unreadCount: number;
  folder?: "primary" | "request" | "hidden_request";
}
