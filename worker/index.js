import { onRequestGet, onRequestPost } from "../functions/api/messages.js";

const MESSAGE_PATH = "/api/messages";

function methodNotAllowed() {
  return Response.json(
    { error: "Method not allowed." },
    {
      status: 405,
      headers: {
        Allow: "GET, POST",
        "Cache-Control": "no-store",
      },
    },
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    if (pathname !== MESSAGE_PATH) {
      return env.ASSETS.fetch(request);
    }

    const context = { request, env };
    if (request.method === "GET") {
      return onRequestGet(context);
    }
    if (request.method === "POST") {
      return onRequestPost(context);
    }
    return methodNotAllowed();
  },
};
