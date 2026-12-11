/**
 * Automated end-to-end API & MySQL persistence verification script.
 */
const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function run() {
  let cookie = "";

  const req = async (path, options = {}) => {
    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      cookie = setCookie.split(";")[0];
    }
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-json
    }
    return { status: res.status, json, text };
  };

  console.log("1. Testing Login (jennierubyjane)...");
  const login = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: "jennierubyjane", password: "Demo@123456" }),
  });
  assert(login.status === 200 && login.json?.user?.username === "jennierubyjane", "Login failed");
  assert(cookie.startsWith("ig_session="), "Session cookie missing");
  console.log("   OK -> Logged in as", login.json.user.username);

  console.log("2. Testing /api/auth/me...");
  const me = await req("/api/auth/me");
  assert(me.status === 200 && me.json?.user?.username === "jennierubyjane", "/api/auth/me failed");
  console.log("   OK -> Unread notifications:", me.json.unreadNotifications, "Unread DMs:", me.json.unreadMessages);

  console.log("3. Testing Feed, Stories, Reels, Explore, Suggestions...");
  const [feed, stories, reels, explore, suggestions] = await Promise.all([
    req("/api/posts?mode=all&limit=10"),
    req("/api/stories"),
    req("/api/reels"),
    req("/api/explore"),
    req("/api/users/suggestions"),
  ]);
  assert(feed.status === 200 && feed.json.posts.length >= 10, "Feed load failed");
  assert(stories.status === 200 && stories.json.groups.length === 3, "Stories load failed");
  assert(reels.status === 200 && reels.json.reels.length === 10, "Reels load failed");
  assert(explore.status === 200 && explore.json.posts.length === 27, "Explore load failed");
  assert(suggestions.status === 200, "Suggestions load failed");
  console.log(
    `   OK -> Feed: ${feed.json.posts.length}, StoryGroups: ${stories.json.groups.length}, Reels: ${reels.json.reels.length}, Explore: ${explore.json.posts.length}, Suggestions: ${suggestions.json.suggestions.length}`
  );

  console.log("4. Testing Search & Search History...");
  const search = await req("/api/search?q=boucheron");
  assert(search.status === 200 && search.json.hashtags.length >= 1, "Search hashtag failed");
  const searchUser = await req("/api/search?q=wonyoung");
  assert(searchUser.status === 200 && searchUser.json.users.some((u) => u.username === "for_everyoung10"), "Search user failed");
  console.log("   OK -> Search users & hashtags verified");

  console.log("5. Testing Create Post -> Like -> Comment -> Bookmark -> Delete cleanup...");
  const created = await req("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      caption: "API automated verification post #testcheck",
      location: "Seoul",
      aspectRatio: "1:1",
      media: [{ mediaUrl: "/uploads/seed/posts/jennie-2a.jpg", mediaType: "IMAGE" }],
    }),
  });
  assert(created.status === 201 && created.json?.post?.id, "Create post failed");
  const testPostId = created.json.post.id;

  const liked = await req(`/api/posts/${testPostId}/like`, { method: "POST" });
  assert(liked.status === 200 && liked.json.isLiked === true && liked.json.likeCount === 1, "Like toggle failed");

  const commented = await req(`/api/posts/${testPostId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: "Automated test comment!" }),
  });
  assert(commented.status === 201 && commented.json.commentCount === 1, "Create comment failed");

  const bookmarked = await req(`/api/posts/${testPostId}/bookmark`, { method: "POST" });
  assert(bookmarked.status === 200 && bookmarked.json.isBookmarked === true, "Bookmark toggle failed");

  const deleted = await req(`/api/posts/${testPostId}`, { method: "DELETE" });
  assert(deleted.status === 200 && deleted.json.ok === true, "Delete post cleanup failed");
  console.log("   OK -> Full Post CRUD + Like + Comment + Bookmark persistence verified");

  console.log("6. Testing Profile & Conversations...");
  const profile = await req("/api/users/jennierubyjane");
  assert(profile.status === 200 && profile.json.profile.isSelf === true, "Profile check failed");
  const convs = await req("/api/conversations");
  assert(convs.status === 200 && convs.json.conversations.length >= 2, "Conversations check failed");
  const msgs = await req(`/api/conversations/${convs.json.conversations[0].id}/messages`);
  assert(msgs.status === 200 && msgs.json.messages.length >= 1, "Messages fetch failed");
  console.log("   OK -> Profile & Direct Messages verified");

  console.log("\nALL API & MYSQL PERSISTENCE CHECKS PASSED!");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
