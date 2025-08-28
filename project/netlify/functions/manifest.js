exports.handler = async () => {
  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore({ name: "site-images" });
    const entry = await store.getWithMetadata("manifests/current.json", { type: "json" });
    const data = (entry && entry.data) || { products:{}, hero:{} };
    return { statusCode:200, headers:{"Content-Type":"application/json"}, body:JSON.stringify(data)};
  } catch(err) {
    return { statusCode:200, headers:{"Content-Type":"application/json"}, body:JSON.stringify({products:{},hero:{}})};
  }
};
