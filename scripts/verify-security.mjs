const BASE = "http://127.0.0.1:3000";

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function loginAs(username) {
  const res = await fetch(`${BASE}/api/auth/switch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  assert(res.ok, `Switch login failed for ${username}: ${res.status}`);
  const setCookie = res.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  assert(cookie.startsWith("ig_session="), `Missing ig_session cookie for ${username}`);
  return { cookie, data: await res.json() };
}

async function main() {
  console.log("=== Security & Logic Hardening Regression Suite ===");

  const jennie = await loginAs("jennierubyjane");
  const karina = await loginAs("katarinabluu");

  // 1. SVG Upload XSS Blocked (400)
  {
    const form = new FormData();
    form.append(
      "file",
      new Blob(['<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'], {
        type: "image/svg+xml",
      }),
      "xss.svg"
    );
    const res = await fetch(`${BASE}/api/upload`, {
      method: "POST",
      headers: { Cookie: jennie.cookie },
      body: form,
    });
    assert(res.status === 400, `Expected 400 for SVG upload, got ${res.status}`);
    console.log("  [PASS] 1. SVG upload rejected (400)");
  }

  // 2. Fake-JPEG (spoofed MIME with HTML magic bytes) Blocked (400)
  {
    const form = new FormData();
    form.append(
      "file",
      new Blob(["<html><script>alert(1)</script></html>"], { type: "image/jpeg" }),
      "spoof.jpg"
    );
    const res = await fetch(`${BASE}/api/upload`, {
      method: "POST",
      headers: { Cookie: jennie.cookie },
      body: form,
    });
    assert(res.status === 400, `Expected 400 for spoofed JPEG magic bytes, got ${res.status}`);
    console.log("  [PASS] 2. Spoofed JPEG magic bytes rejected (400)");
  }

  // 3. javascript: Website URL Rejected (400)
  {
    const res = await fetch(`${BASE}/api/users/profile`, {
      method: "PATCH",
      headers: { Cookie: jennie.cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ website: "javascript:alert(document.cookie)" }),
    });
    assert(res.status === 400, `Expected 400 for javascript: website, got ${res.status}`);
    console.log("  [PASS] 3. javascript: website URL rejected (400)");
  }

  // 4. Reserved settingsJson keys stripped on PATCH /api/users/profile
  {
    const res = await fetch(`${BASE}/api/users/profile`, {
      method: "PATCH",
      headers: { Cookie: jennie.cookie, "Content-Type": "application/json" },
      body: JSON.stringify({
        settingsJson: {
          activeNote: { text: "SPOOFED_NOTE", audience: "mutual_followers", createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 86400000).toISOString() },
        },
      }),
    });
    assert(res.ok, `PATCH profile with reserved key returned ${res.status}`);
    const meRes = await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: jennie.cookie } });
    const meData = await meRes.json();
    assert(
      meData.user?.settingsJson?.activeNote?.text !== "SPOOFED_NOTE",
      "Reserved settingsJson.activeNote was overwritten via profile PATCH!"
    );
    console.log("  [PASS] 4. Reserved settingsJson keys stripped cleanly");
  }

  // 5. Invalid ?limit=abc does not crash /api/posts (200)
  {
    const res = await fetch(`${BASE}/api/posts?limit=abc`, {
      headers: { Cookie: jennie.cookie },
    });
    assert(res.status === 200, `Expected 200 for ?limit=abc, got ${res.status}`);
    const data = await res.json();
    assert(Array.isArray(data.posts), "Expected posts array");
    console.log(`  [PASS] 5. /api/posts?limit=abc safely clamped (${data.posts.length} posts)`);
  }

  // 6. Malformed percent-encoding in /api/users/%E0%A4%A returns 400 (not 500)
  {
    const res = await fetch(`${BASE}/api/users/%E0%A4%A`);
    assert(res.status === 400, `Expected 400 for malformed URI username, got ${res.status}`);
    console.log("  [PASS] 6. Malformed URI parameter returns 400 instead of 500");
  }

  // 7. Cross-post comment thread hijacking rejected (400) — using a temporary post that gets deleted
  {
    const postsRes = await fetch(`${BASE}/api/posts?limit=2`, { headers: { Cookie: jennie.cookie } });
    const postsData = await postsRes.json();
    assert(postsData.posts.length >= 1, "Need at least 1 existing post");
    const postB = postsData.posts[0];

    const tempPostRes = await fetch(`${BASE}/api/posts`, {
      method: "POST",
      headers: { Cookie: jennie.cookie, "Content-Type": "application/json" },
      body: JSON.stringify({
        caption: "temp security check post",
        media: [{ mediaUrl: "/uploads/seed/avatars/jennie.jpg", mediaType: "IMAGE" }],
      }),
    });
    assert(tempPostRes.status === 201, `Expected 201 creating temp post, got ${tempPostRes.status}`);
    const tempPost = (await tempPostRes.json()).post;

    try {
      const cRes = await fetch(`${BASE}/api/posts/${tempPost.id}/comments`, {
        method: "POST",
        headers: { Cookie: jennie.cookie, "Content-Type": "application/json" },
        body: JSON.stringify({ content: "temp security check comment" }),
      });
      assert(cRes.status === 201, `Expected 201 creating comment on tempPost, got ${cRes.status}`);
      const cData = await cRes.json();

      const hijackRes = await fetch(`${BASE}/api/posts/${postB.id}/comments`, {
        method: "POST",
        headers: { Cookie: jennie.cookie, "Content-Type": "application/json" },
        body: JSON.stringify({ content: "hijack attempt", parentId: cData.comment.id }),
      });
      assert(
        hijackRes.status === 400,
        `Expected 400 for cross-post parentId hijack, got ${hijackRes.status}`
      );
      console.log("  [PASS] 7. Cross-post comment parentId hijacking rejected (400)");
    } finally {
      await fetch(`${BASE}/api/posts/${tempPost.id}`, {
        method: "DELETE",
        headers: { Cookie: jennie.cookie },
      });
    }
  }

  // 8. /api/auth/switch strips email PII
  {
    const res = await fetch(`${BASE}/api/auth/switch`);
    assert(res.ok, `GET /api/auth/switch returned ${res.status}`);
    const data = await res.json();
    assert(
      (data.accounts || []).every((a) => !("email" in a)),
      "GET /api/auth/switch leaked email field!"
    );
    console.log("  [PASS] 8. /api/auth/switch strips email PII");
  }

  // 9. /uploads security headers (X-Content-Type-Options: nosniff)
  {
    const res = await fetch(`${BASE}/uploads/seed/avatars/jennie.jpg`);
    assert(res.ok, `Expected 200 for avatar asset, got ${res.status}`);
    const nosniff = res.headers.get("x-content-type-options");
    assert(nosniff === "nosniff", `Expected X-Content-Type-Options: nosniff, got ${nosniff}`);
    console.log("  [PASS] 9. /uploads serves X-Content-Type-Options: nosniff");
  }

  // 10. Private account access control + restore
  {
    // Temporarily set Karina private & have Jennie unfollow? Wait — don't mutate Jennie/Karina follow graph!
    // Instead test unauthenticated access when Karina is temporarily private, then immediately restore isPrivate: false.
    const setPriv = await fetch(`${BASE}/api/users/profile`, {
      method: "PATCH",
      headers: { Cookie: karina.cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ isPrivate: true }),
    });
    assert(setPriv.ok, "Failed to toggle karina private");

    try {
      const anonProfileRes = await fetch(`${BASE}/api/users/katarinabluu`);
      assert(anonProfileRes.ok, `Expected 200 profile shell for private user, got ${anonProfileRes.status}`);
      const anonProfile = await anonProfileRes.json();
      assert(anonProfile.profile?.isPrivateRestricted === true, "Expected isPrivateRestricted=true for anonymous viewer");
      assert((anonProfile.posts || []).length === 0, "Private user posts leaked to anonymous viewer!");

      const anonConnRes = await fetch(`${BASE}/api/users/katarinabluu/connections?type=followers`);
      assert(anonConnRes.status === 403, `Expected 403 on private connections, got ${anonConnRes.status}`);
      console.log("  [PASS] 10. Private account hides posts & blocks connections (403) for non-followers");
    } finally {
      await fetch(`${BASE}/api/users/profile`, {
        method: "PATCH",
        headers: { Cookie: karina.cookie, "Content-Type": "application/json" },
        body: JSON.stringify({ isPrivate: false }),
      });
    }
  }

  // 11. Invalid JSON body returns 400 (not 500)
  {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert(res.status === 400, `Expected 400 for malformed JSON, got ${res.status}`);
    console.log("  [PASS] 11. Malformed JSON returns 400 instead of 500");
  }

  console.log("=== ALL 11 SECURITY & LOGIC REGRESSION CHECKS PASSED ===");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
