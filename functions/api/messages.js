const MAX_NAME_LENGTH = 24;
const MAX_MESSAGE_LENGTH = 60;
const MAX_BODY_BYTES = 2048;
const MESSAGE_LIMIT = 50;

function jsonResponse(body, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function hasDatabase(context) {
  if (context.env.DB) return true;
  console.error("Missing D1 binding: DB");
  return false;
}

export async function onRequestGet(context) {
  if (!hasDatabase(context)) {
    return jsonResponse({ error: "Message storage is not configured." }, 503);
  }

  try {
    const { results } = await context.env.DB.prepare(
      "SELECT id, name, text, created_at AS createdAt FROM memo_messages ORDER BY id DESC LIMIT ?",
    )
      .bind(MESSAGE_LIMIT)
      .all();

    return jsonResponse({ messages: results });
  } catch (error) {
    console.error("Failed to read memo messages from D1.", error);
    return jsonResponse({ error: "Unable to load messages." }, 500);
  }
}

export async function onRequestPost(context) {
  if (!hasDatabase(context)) {
    return jsonResponse({ error: "Message storage is not configured." }, 503);
  }

  const contentLength = Number(context.request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Message is too large." }, 413);
  }

  let body;
  try {
    const rawBody = await context.request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: "Message is too large." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Request body must be a JSON object." }, 400);
  }
  if (
    (body.name !== undefined && typeof body.name !== "string") ||
    typeof body.text !== "string"
  ) {
    return jsonResponse({ error: "Name and message must be text." }, 400);
  }

  const name = body.name?.trim() || "Anonymous";
  const text = body.text.trim();
  const normalizedName = (name || "Anonymous").slice(0, MAX_NAME_LENGTH);

  if (!text || text.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(
      { error: `Message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.` },
      400,
    );
  }

  if (name.length > MAX_NAME_LENGTH) {
    return jsonResponse(
      { error: `Name must be at most ${MAX_NAME_LENGTH} characters.` },
      400,
    );
  }

  const createdAt = new Date().toISOString();

  try {
    const { meta } = await context.env.DB.prepare(
      "INSERT INTO memo_messages (name, text, created_at) VALUES (?, ?, ?)",
    )
      .bind(normalizedName, text, createdAt)
      .run();

    return jsonResponse(
      {
        message: {
          id: meta.last_row_id,
          name: normalizedName,
          text,
          createdAt,
        },
      },
      201,
    );
  } catch (error) {
    console.error("Failed to save memo message to D1.", error);
    return jsonResponse({ error: "Unable to save message." }, 500);
  }
}
