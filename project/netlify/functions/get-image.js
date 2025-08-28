exports.handler = async (event) => {
  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore({ name: "site-images" });
    const url = new URL(event.rawUrl);
    const storeKey = url.searchParams.get("storeKey");
    if (!storeKey) return { statusCode: 400, body: "Missing storeKey" };
    const entry = await store.getWithMetadata(storeKey, { type: "arrayBuffer" });
    if (!entry) return { statusCode: 404, body: "Not found" };
    const contentType = (entry.metadata && entry.metadata.contentType) || "application/octet-stream";
    const base64 = Buffer.from(entry.data).toString("base64");
    return { statusCode:200, headers:{"Content-Type":contentType,"Cache-Control":"public, max-age=3600"}, isBase64Encoded:true, body:base64 };
  } catch(err) {
    return { statusCode:500, body:"Error" };
  }
};
