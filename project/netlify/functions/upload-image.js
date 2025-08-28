exports.handler = async (event, context) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }
  const user = context.clientContext && context.clientContext.user;
  if (!user) return { statusCode: 401, body: "Unauthorized" };
  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore({ name: "site-images" });
    const body = JSON.parse(event.body || "{}");
    const { kind, key, dataUrl } = body;
    if (!["product","hero"].includes(kind) || !key || !dataUrl) {
      return { statusCode: 400, body: "Invalid payload" };
    }
    const match = dataUrl.match(/^data:(.+?);base64,(.+)$/);
    if (!match) return { statusCode: 400, body: "Invalid dataUrl" };
    const contentType = match[1];
    const base64 = match[2];
    const buffer = Buffer.from(base64, "base64");
    const blobKey = `${kind}/${key}`;
    await store.set(blobKey, buffer, { metadata: { contentType, updatedAt: new Date().toISOString() } });
    const manifestKey = "manifests/current.json";
    let manifest = { products:{}, hero:{} };
    try {
      const entry = await store.getWithMetadata(manifestKey,{type:"json"});
      if (entry && entry.data) manifest = entry.data;
    } catch(e){}
    if (kind==="product") manifest.products[key] = { storeKey: blobKey, contentType, updatedAt: new Date().toISOString() };
    else manifest.hero[key] = { storeKey: blobKey, contentType, updatedAt: new Date().toISOString() };
    await store.set(manifestKey, JSON.stringify(manifest), { metadata: { contentType:"application/json" } });
    return { statusCode: 200, headers:{"Content-Type":"application/json"}, body: JSON.stringify({ok:true}) };
  } catch(err) {
    return { statusCode:500, body:"Upload failed" };
  }
};
