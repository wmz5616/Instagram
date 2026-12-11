const BASE = "http://localhost:3000";

async function run() {
  const loginRes = await fetch(`${BASE}/api/auth/switch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jennierubyjane" }),
  });
  if (!loginRes.ok) throw new Error(`Auth switch failed: ${loginRes.status}`);
  const cookie = loginRes.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error("Missing session cookie");

  const headers = {
    "Content-Type": "application/json",
    Cookie: cookie,
  };

  // 1. Test PATCH /api/users/profile with all new 2026 settings fields
  const patchRes = await fetch(`${BASE}/api/users/profile`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      showThreadsBadge: false,
      isAiProfile: true,
      showAccountSuggestions: false,
      hideLikeAndShareCounts: true,
      gender: "male",
      languagePreference: "ja",
      settingsJson: { pushLikes: false, allowCommentsFrom: "followers" },
    }),
  });
  if (!patchRes.ok) throw new Error(`PATCH profile failed: ${patchRes.status}`);
  const patched = await patchRes.json();
  if (
    patched.user.showThreadsBadge !== false ||
    patched.user.isAiProfile !== true ||
    patched.user.showAccountSuggestions !== false ||
    patched.user.hideLikeAndShareCounts !== true ||
    patched.user.gender !== "male" ||
    patched.user.languagePreference !== "ja" ||
    patched.user.settingsJson?.allowCommentsFrom !== "followers"
  ) {
    throw new Error(`PATCH profile mismatch: ${JSON.stringify(patched.user)}`);
  }

  // 2. Verify GET /api/auth/me reads persisted MySQL fields
  const meRes = await fetch(`${BASE}/api/auth/me`, { headers });
  const meData = await meRes.json();
  if (meData.user.isAiProfile !== true || meData.user.languagePreference !== "ja") {
    throw new Error(`GET /api/auth/me mismatch: ${JSON.stringify(meData.user)}`);
  }

  // 3. Test Close Friends toggle (add & remove)
  const cfListRes = await fetch(`${BASE}/api/users/close-friends`, { headers });
  const cfList = await cfListRes.json();
  if (!cfList.users?.length) throw new Error("No close-friends candidates returned");
  const targetUser = cfList.users[0];

  const cfAdd = await fetch(`${BASE}/api/users/close-friends`, {
    method: "POST",
    headers,
    body: JSON.stringify({ friendId: targetUser.id }),
  });
  const cfAddJson = await cfAdd.json();
  if (cfAddJson.isCloseFriend !== !targetUser.isCloseFriend) {
    throw new Error("Close friend toggle failed");
  }
  // Toggle back to clean state
  await fetch(`${BASE}/api/users/close-friends`, {
    method: "POST",
    headers,
    body: JSON.stringify({ friendId: targetUser.id }),
  });

  // 4. Test Blocked Users (block -> list -> unblock)
  const blkAdd = await fetch(`${BASE}/api/users/blocked`, {
    method: "POST",
    headers,
    body: JSON.stringify({ userId: targetUser.id }),
  });
  if (!blkAdd.ok) throw new Error(`Block user failed: ${blkAdd.status}`);

  const blkListRes = await fetch(`${BASE}/api/users/blocked`, { headers });
  const blkList = await blkListRes.json();
  if (!blkList.blocked.some((u) => u.id === targetUser.id)) {
    throw new Error("Blocked user not persisted in MySQL");
  }

  const blkDel = await fetch(`${BASE}/api/users/blocked?userId=${encodeURIComponent(targetUser.id)}`, {
    method: "DELETE",
    headers,
  });
  if (!blkDel.ok) throw new Error(`Unblock user failed: ${blkDel.status}`);

  // 5. Verify GET /api/users/activity returns real MySQL data
  const actRes = await fetch(`${BASE}/api/users/activity`, { headers });
  if (!actRes.ok) throw new Error(`GET /api/users/activity failed: ${actRes.status}`);
  const actData = await actRes.json();
  if (!actData.account || !Array.isArray(actData.posts) || !Array.isArray(actData.likes)) {
    throw new Error(`Invalid activity payload: ${JSON.stringify(actData)}`);
  }

  // 6. Test extended settingsJson persistence (hiddenStory, restricted, muted, hiddenWords, supervision, qr, helpRating)
  const extRes = await fetch(`${BASE}/api/users/profile`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      settingsJson: {
        hiddenStoryUserIds: [targetUser.id],
        restrictedUserIds: [targetUser.id],
        mutedUsers: { [targetUser.id]: { posts: true, stories: false } },
        advancedCommentFiltering: true,
        hideOffensiveMessageRequests: false,
        customHiddenWords: "spam, scam",
        browserLinkHistory: false,
        dailyTimeLimitMin: 30,
        sleepModeEnabled: true,
        qrTheme: 2,
        helpRating: 5,
      },
    }),
  });
  if (!extRes.ok) throw new Error(`PATCH extended settings failed: ${extRes.status}`);
  const extData = await extRes.json();
  if (
    extData.user.settingsJson?.dailyTimeLimitMin !== 30 ||
    extData.user.settingsJson?.helpRating !== 5 ||
    extData.user.settingsJson?.qrTheme !== 2 ||
    !extData.user.settingsJson?.restrictedUserIds?.includes(targetUser.id)
  ) {
    throw new Error(`Extended settingsJson mismatch: ${JSON.stringify(extData.user.settingsJson)}`);
  }

  // 7. Restore clean default profile state for jennierubyjane
  await fetch(`${BASE}/api/users/profile`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      showThreadsBadge: true,
      isAiProfile: false,
      showAccountSuggestions: true,
      hideLikeAndShareCounts: false,
      gender: "prefer_not_to_say",
      languagePreference: "zh-CN",
      themePreference: "dark",
      settingsJson: {
        pushLikes: true,
        allowCommentsFrom: "everyone",
        hiddenStoryUserIds: [],
        restrictedUserIds: [],
        mutedUsers: {},
        advancedCommentFiltering: false,
        hideOffensiveMessageRequests: true,
        customHiddenWords: "",
        browserLinkHistory: true,
        dailyTimeLimitMin: 0,
        sleepModeEnabled: false,
        qrTheme: 0,
        helpRating: 0,
      },
    }),
  });

  console.log("ALL SETTINGS MYSQL PERSISTENCE CHECKS PASSED!");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
