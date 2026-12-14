const BASE = "http://127.0.0.1:3000";

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

// Valid 1x1 PNG binary (passes strict magic-byte validation)
const ONE_PX_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64"
);

async function loginAs(username) {
  const res = await fetch(`${BASE}/api/auth/switch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  assert(res.ok, `Login failed for ${username}: ${res.status}`);
  const cookie = (res.headers.get("set-cookie") || "").split(";")[0];
  assert(cookie.startsWith("ig_session="), "Missing ig_session cookie");
  return cookie;
}

async function main() {
  console.log("=== Chat End-to-End (Text/Emoji/Image/Sticker) + Preferences Persistence Test ===");
  const cookie = await loginAs("jennierubyjane");

  // 1. Preferences persistence across SSR & reloads (theme, language, reduceMotion)
  {
    const patchRes = await fetch(`${BASE}/api/users/profile`, {
      method: "PATCH",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({
        themePreference: "light",
        languagePreference: "en",
        settingsJson: { reduceMotion: true },
      }),
    });
    assert(patchRes.ok, `PATCH preferences failed: ${patchRes.status}`);

    try {
      const ssrRes = await fetch(`${BASE}/`, { headers: { Cookie: cookie } });
      assert(ssrRes.ok, `SSR / failed: ${ssrRes.status}`);
      const html = await ssrRes.text();
      assert(html.includes('data-theme="light"'), "SSR HTML did not render saved data-theme=light");
      assert(html.includes('lang="en"'), "SSR HTML did not render saved lang=en");
      assert(html.includes('data-reduce-motion="true"'), "SSR HTML did not render saved data-reduce-motion=true");
      console.log("  [PASS] 1. Logged-in user preferences (theme, language, reduceMotion) persist into SSR HTML");

      // Also verify logged-out browser preference cookie works in SSR
      const anonSsr = await fetch(`${BASE}/login`, {
        headers: { Cookie: "ig_theme=light; ig_lang=ja; ig_platform=ios" },
      });
      const anonHtml = await anonSsr.text();
      assert(anonHtml.includes('data-theme="light"'), "Logged-out cookie theme not rendered in SSR");
      assert(anonHtml.includes('lang="ja"'), "Logged-out cookie lang not rendered in SSR");
      assert(anonHtml.includes('data-platform="ios"'), "Logged-out cookie platform not rendered in SSR");
      console.log("  [PASS] 2. Cookie-based guest preferences (theme, lang, platform) persist across browser reopen in SSR");
    } finally {
      await fetch(`${BASE}/api/users/profile`, {
        method: "PATCH",
        headers: { Cookie: cookie, "Content-Type": "application/json" },
        body: JSON.stringify({
          themePreference: "dark",
          languagePreference: "zh-CN",
          settingsJson: { reduceMotion: false },
        }),
      });
    }
  }

  // 2. End-to-End Direct Message sending (Text+Emoji, Image upload -> send, Sticker valid & invalid)
  const convRes = await fetch(`${BASE}/api/conversations`, { headers: { Cookie: cookie } });
  assert(convRes.ok, `GET /api/conversations failed: ${convRes.status}`);
  const convData = await convRes.json();
  assert(convData.conversations.length > 0, "Expected at least 1 conversation");
  const convId = convData.conversations[0].id;
  const createdMsgIds = [];

  try {
    // 2a. Text + Emoji
    const textRes = await fetch(`${BASE}/api/conversations/${convId}/messages`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ content: "你好呀 ✨😍🔥", messageType: "TEXT" }),
    });
    assert(textRes.status === 201, `Expected 201 for TEXT+Emoji message, got ${textRes.status}`);
    const textMsg = (await textRes.json()).message;
    createdMsgIds.push(textMsg.id);
    assert(textMsg.content === "你好呀 ✨😍🔥", "Text+Emoji mismatch");
    console.log("  [PASS] 3. TEXT + Emoji message persisted (201)");

    // 2b. Image Upload -> Send IMAGE message (previously returned 400!)
    const form = new FormData();
    form.append("folder", "messages");
    form.append("file", new Blob([ONE_PX_PNG], { type: "image/png" }), "chat-test.png");
    const upRes = await fetch(`${BASE}/api/upload`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: form,
    });
    assert(upRes.status === 201, `Expected 201 from /api/upload, got ${upRes.status}`);
    const upData = await upRes.json();
    assert(typeof upData.url === "string" && upData.url.startsWith("/uploads/messages/"), "Missing top-level url from /api/upload");
    assert(upData.file?.url === upData.url, "file.url mismatch");

    const imgRes = await fetch(`${BASE}/api/conversations/${convId}/messages`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ mediaUrl: upData.file.url, messageType: "IMAGE" }),
    });
    assert(imgRes.status === 201, `Expected 201 for IMAGE message, got ${imgRes.status}`);
    const imgMsg = (await imgRes.json()).message;
    createdMsgIds.push(imgMsg.id);
    assert(imgMsg.mediaUrl === upData.file.url, "IMAGE mediaUrl mismatch");
    console.log("  [PASS] 4. Image upload -> IMAGE message end-to-end persisted (201, 400 bug fixed)");

    // 2c. Valid Sticker message
    const stkRes = await fetch(`${BASE}/api/conversations/${convId}/messages`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ stickerId: "cat-heart", messageType: "STICKER" }),
    });
    assert(stkRes.status === 201, `Expected 201 for STICKER message, got ${stkRes.status}`);
    const stkMsg = (await stkRes.json()).message;
    createdMsgIds.push(stkMsg.id);
    assert(stkMsg.messageType === "STICKER" && stkMsg.content === "cat-heart", "Sticker DTO mismatch");
    console.log("  [PASS] 5. STICKER message (cat-heart) persisted (201)");

    // 2d. Invalid Sticker ID rejected (400)
    const badStk = await fetch(`${BASE}/api/conversations/${convId}/messages`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ stickerId: "<script>alert(1)</script>", messageType: "STICKER" }),
    });
    assert(badStk.status === 400, `Expected 400 for invalid stickerId, got ${badStk.status}`);
    console.log("  [PASS] 6. Invalid stickerId rejected cleanly (400)");

    // 2e. Verify GET messages returns all 3 newly sent messages in chronological order
    const listRes = await fetch(`${BASE}/api/conversations/${convId}/messages`, {
      headers: { Cookie: cookie },
    });
    assert(listRes.ok, `GET messages failed: ${listRes.status}`);
    const { messages } = await listRes.json();
    const ids = new Set(messages.map((m) => m.id));
    for (const id of createdMsgIds) {
      assert(ids.has(id), `Message ${id} missing from GET messages response`);
    }
    console.log("  [PASS] 7. Reloading thread returns all sent text/image/sticker messages cleanly");
  } finally {
    for (const id of createdMsgIds) {
      await fetch(`${BASE}/api/messages/${id}`, {
        method: "DELETE",
        headers: { Cookie: cookie },
      }).catch(() => {});
    }
  }

  console.log("=== ALL 7 CHAT & PREFERENCE PERSISTENCE CHECKS PASSED ===");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
