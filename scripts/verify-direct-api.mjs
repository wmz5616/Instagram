const BASE = "http://localhost:3000";

async function run() {
  const sw = await fetch(`${BASE}/api/auth/switch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jennierubyjane" }),
  });
  if (!sw.ok) throw new Error(`Auth switch failed: ${sw.status}`);
  const cookie = sw.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error("Missing cookie");
  const headers = { "Content-Type": "application/json", Cookie: cookie };

  // 1. Notes CRUD (POST -> GET -> DELETE -> GET)
  const n1 = await fetch(`${BASE}/api/notes`, {
    method: "POST",
    headers,
    body: JSON.stringify({ text: "Listening to Mantra ✨", audience: "close_friends" }),
  });
  if (!n1.ok) throw new Error(`POST /api/notes failed: ${n1.status}`);
  const nGet = await (await fetch(`${BASE}/api/notes`, { headers })).json();
  if (nGet.myNote?.text !== "Listening to Mantra ✨" || nGet.myNote?.audience !== "close_friends") {
    throw new Error(`Note not persisted: ${JSON.stringify(nGet)}`);
  }
  const nDel = await fetch(`${BASE}/api/notes`, { method: "DELETE", headers });
  if (!nDel.ok) throw new Error(`DELETE /api/notes failed: ${nDel.status}`);
  const nGet2 = await (await fetch(`${BASE}/api/notes`, { headers })).json();
  if (nGet2.myNote !== null) throw new Error("Note not deleted");

  // 2. Conversations + Request Hide -> Accept -> Restore
  const c1 = await (await fetch(`${BASE}/api/conversations`, { headers })).json();
  if (!Array.isArray(c1.conversations) || !Array.isArray(c1.requests) || !Array.isArray(c1.hiddenRequests)) {
    throw new Error("Invalid conversations response shape");
  }
  const firstId = c1.conversations[0]?.id;
  if (!firstId) throw new Error("No conversation found");

  const hideRes = await fetch(`${BASE}/api/conversations/${firstId}/request`, {
    method: "POST",
    headers,
    body: JSON.stringify({ action: "hide" }),
  });
  if (!hideRes.ok) throw new Error(`Hide request failed: ${hideRes.status}`);
  const c2 = await (await fetch(`${BASE}/api/conversations`, { headers })).json();
  if (!c2.hiddenRequests.some((x) => x.id === firstId)) {
    throw new Error("Conversation not moved to hiddenRequests");
  }

  const accRes = await fetch(`${BASE}/api/conversations/${firstId}/request`, {
    method: "POST",
    headers,
    body: JSON.stringify({ action: "accept" }),
  });
  if (!accRes.ok) throw new Error(`Accept request failed: ${accRes.status}`);
  const c3 = await (await fetch(`${BASE}/api/conversations`, { headers })).json();
  if (!c3.conversations.some((x) => x.id === firstId)) {
    throw new Error("Conversation not restored to primary inbox");
  }

  // 3. Message Send -> Unsend
  const mSend = await (
    await fetch(`${BASE}/api/conversations/${firstId}/messages`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: "Hello direct verification", messageType: "TEXT" }),
    })
  ).json();
  if (!mSend.message?.id) throw new Error("Send message failed");

  const mDel = await fetch(`${BASE}/api/messages/${mSend.message.id}`, {
    method: "DELETE",
    headers,
  });
  if (!mDel.ok) throw new Error(`Unsend message failed: ${mDel.status}`);

  console.log("ALL NOTES + REQUESTS + DIRECT MESSAGING API CHECKS PASSED!");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
