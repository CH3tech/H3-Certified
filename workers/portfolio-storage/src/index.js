const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const DOWNLOAD_TYPES = new Set([
  "application/pdf",
  "application/zip",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);
const MIME_BY_EXTENSION = new Map([
  ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"], ["png", "image/png"], ["webp", "image/webp"], ["gif", "image/gif"],
  ["mp4", "video/mp4"], ["webm", "video/webm"], ["mov", "video/quicktime"],
  ["pdf", "application/pdf"], ["zip", "application/zip"], ["txt", "text/plain"],
  ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
]);
const MAX_SIZES = new Map([
  ["image/jpeg", 10 * 1024 * 1024], ["image/png", 10 * 1024 * 1024], ["image/webp", 10 * 1024 * 1024], ["image/gif", 10 * 1024 * 1024],
  ["video/mp4", 50 * 1024 * 1024], ["video/webm", 50 * 1024 * 1024], ["video/quicktime", 50 * 1024 * 1024],
  ...[...DOWNLOAD_TYPES].map(type => [type, 25 * 1024 * 1024])
]);
let cachedJwks = null;
let cachedJwksUntil = 0;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowedOrigins = String(env.ALLOWED_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean);
  if (!allowedOrigins.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name, Range",
    "Access-Control-Expose-Headers": "Accept-Ranges, Content-Disposition, Content-Length, Content-Range",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function jsonResponse(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), character => character.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

async function loadJwks(force) {
  if (!force && cachedJwks && Date.now() < cachedJwksUntil) return cachedJwks;
  const response = await fetch(JWKS_URL);
  if (!response.ok) throw new HttpError(503, "Firebase token verification is temporarily unavailable.");
  cachedJwks = await response.json();
  cachedJwksUntil = Date.now() + 60 * 60 * 1000;
  return cachedJwks;
}

async function verifyFirebaseToken(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const tokenMatch = /^Bearer\s+([^\s]+)$/i.exec(authorization);
  if (!tokenMatch) throw new HttpError(401, "Sign in to access portfolio files.");
  const tokenParts = tokenMatch[1].split(".");
  if (tokenParts.length !== 3) throw new HttpError(401, "The sign-in token is invalid.");

  let header, claims, signature;
  try {
    header = decodeJsonPart(tokenParts[0]);
    claims = decodeJsonPart(tokenParts[1]);
    signature = decodeBase64Url(tokenParts[2]);
  } catch {
    throw new HttpError(401, "The sign-in token is invalid.");
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new HttpError(401, "The sign-in token is invalid.");
  const projectId = env.FIREBASE_PROJECT_ID;
  const now = Math.floor(Date.now() / 1000);
  if (!projectId || claims.aud !== projectId || claims.iss !== "https://securetoken.google.com/" + projectId
    || typeof claims.sub !== "string" || !claims.sub || !Number.isFinite(claims.exp) || claims.exp <= now
    || !Number.isFinite(claims.iat) || claims.iat > now + 60) {
    throw new HttpError(401, "The sign-in token is invalid or expired.");
  }

  let jwks = await loadJwks(false), jwk = (jwks.keys || []).find(key => key.kid === header.kid);
  if (!jwk) {
    jwks = await loadJwks(true); jwk = (jwks.keys || []).find(key => key.kid === header.kid);
  }
  if (!jwk) throw new HttpError(401, "The sign-in token key is no longer valid.");
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signedData = new TextEncoder().encode(tokenParts[0] + "." + tokenParts[1]);
  if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, signedData)) {
    throw new HttpError(401, "The sign-in token is invalid.");
  }
  return { claims, token: tokenMatch[1] };
}

function validId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
}

function validSlot(value) {
  return typeof value === "string" && /^0[1-5]$/.test(value);
}

function objectKey(uid, postId, slot) {
  if (!validId(uid) || !validId(postId) || !validSlot(slot)) throw new HttpError(400, "The portfolio file reference is invalid.");
  return "portfolio/" + uid + "/" + postId + "/" + slot + "-media";
}

function cleanFileName(value) {
  const cleaned = String(value || "download").replace(/[\u0000-\u001f\u007f]/g, "_").replace(/[\\/]/g, "_").trim();
  const extensionIndex = cleaned.lastIndexOf(".");
  const extension = extensionIndex > 0 ? cleaned.slice(extensionIndex) : "";
  const name = cleaned.length <= 120 ? cleaned : extension.length < 24
    ? cleaned.slice(0, 120 - extension.length) + extension
    : cleaned.slice(0, 120);
  return name || "download";
}

function contentDisposition(name, mode) {
  const fallback = name.replace(/[^\x20-\x7e]|["\\;]/g, "_");
  return mode + '; filename="' + fallback + '"; filename*=UTF-8\'\'' + encodeURIComponent(name);
}

async function firestoreDocument(projectId, path, token) {
  const url = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(projectId)
    + "/databases/(default)/documents/" + path;
  const response = await fetch(url, { headers: { "Authorization": "Bearer " + token } });
  if (response.status === 404) return null;
  if (!response.ok) throw new HttpError(502, "Could not verify the account's portfolio permissions.");
  return response.json();
}

async function canDeleteOtherUserMedia(claims, token, env, ownerUid, postId) {
  if (claims.email === "h3.tech.inc@gmail.com" && claims.email_verified === true) return true;
  const roleDocument = await firestoreDocument(env.FIREBASE_PROJECT_ID, "siteAdmins/" + claims.sub, token);
  const role = roleDocument && roleDocument.fields && roleDocument.fields.role && roleDocument.fields.role.stringValue;
  if (role === "admin") return true;
  if (role !== "moderator") return false;
  const reportId = "portfolio_" + postId;
  const report = await firestoreDocument(env.FIREBASE_PROJECT_ID, "reports/" + reportId, token);
  const fields = report && report.fields;
  return !!(fields && fields.type && fields.type.stringValue === "portfolio"
    && fields.targetId && fields.targetId.stringValue === postId && ownerUid);
}

async function uploadMedia(request, env, claims, token, postId, slot, cors) {
  if (!validId(postId) || !validSlot(slot)) throw new HttpError(400, "The post or file slot is invalid.");
  const post = await firestoreDocument(env.FIREBASE_PROJECT_ID, "portfolio/" + postId, token);
  if (!post || !post.fields || !post.fields.uid || post.fields.uid.stringValue !== claims.sub) {
    throw new HttpError(403, "You can only upload media to an existing portfolio post you own.");
  }
  const nameHeader = request.headers.get("X-File-Name");
  if (!nameHeader) throw new HttpError(400, "The file name is missing.");
  let name;
  try { name = cleanFileName(decodeURIComponent(nameHeader)) }
  catch { throw new HttpError(400, "The file name is invalid.") }
  const extension = name.split(".").pop().toLowerCase(), type = MIME_BY_EXTENSION.get(extension);
  if (!type || request.headers.get("Content-Type") !== type) throw new HttpError(415, "This file type is not supported.");
  const maxSize = MAX_SIZES.get(type), rawLength = request.headers.get("Content-Length");
  const declaredSize = rawLength === null ? null : Number(rawLength);
  if (declaredSize !== null && (!Number.isSafeInteger(declaredSize) || declaredSize > maxSize)) {
    throw new HttpError(413, "This file exceeds the upload size limit.");
  }
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > maxSize || (declaredSize !== null && declaredSize !== body.byteLength)) {
    throw new HttpError(413, "The uploaded file is empty, too large, or incomplete.");
  }
  const key = objectKey(claims.sub, postId, slot), downloadable = DOWNLOAD_TYPES.has(type);
  await env.PORTFOLIO_BUCKET.put(key, body, {
    httpMetadata: { contentType: type, cacheControl: "private, no-store" },
    customMetadata: { name, downloadable: String(downloadable) }
  });
  return jsonResponse({ path: key, type, name, size: body.byteLength, provider: "r2" }, 201, cors);
}

async function readMedia(request, env, ownerUid, postId, slot, cors) {
  const key = objectKey(ownerUid, postId, slot);
  let object;
  try { object = await env.PORTFOLIO_BUCKET.get(key, { range: request.headers }) }
  catch (error) {
    if (request.headers.has("Range")) throw new HttpError(416, "The requested file range is not available.");
    throw error;
  }
  if (!object) throw new HttpError(404, "This portfolio file is no longer available.");
  const name = cleanFileName(object.customMetadata && object.customMetadata.name || "download");
  const downloadable = object.customMetadata && object.customMetadata.downloadable === "true";
  const headers = new Headers(cors);
  object.writeHttpMetadata(headers);
  headers.set("Content-Disposition", contentDisposition(name, downloadable ? "attachment" : "inline"));
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Accept-Ranges", "bytes");
  const ranged = request.headers.has("Range") && object.range;
  if (ranged) {
    const start = object.range.offset, length = object.range.length;
    headers.set("Content-Range", "bytes " + start + "-" + (start + length - 1) + "/" + object.size);
    headers.set("Content-Length", String(length));
  } else headers.set("Content-Length", String(object.size));
  return new Response(object.body, { status: ranged ? 206 : 200, headers });
}

async function deleteMedia(env, claims, token, ownerUid, postId, slot, cors) {
  const key = objectKey(ownerUid, postId, slot);
  if (claims.sub !== ownerUid && !await canDeleteOtherUserMedia(claims, token, env, ownerUid, postId)) {
    throw new HttpError(403, "You cannot delete this portfolio file.");
  }
  await env.PORTFOLIO_BUCKET.delete(key);
  return jsonResponse({ deleted: true }, 200, cors);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), parts = url.pathname.split("/").filter(Boolean);
    const cors = corsHeaders(request, env);
    if (!cors) return new Response("Origin not allowed.", { status: 403 });
    const responseCors = cors;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!env.PORTFOLIO_BUCKET || !env.FIREBASE_PROJECT_ID) return jsonResponse({ error: "Portfolio storage is not configured." }, 503, responseCors);

    try {
      if (request.method === "POST" && parts.length === 3 && parts[0] === "upload") {
        if (env.PORTFOLIO_UPLOADS_ENABLED !== "true") throw new HttpError(503, "Portfolio uploads are an unreleased feature.");
        const { claims, token } = await verifyFirebaseToken(request, env);
        return await uploadMedia(request, env, claims, token, parts[1], parts[2], responseCors);
      }
      if (request.method === "GET" && parts.length === 4 && parts[0] === "media") {
        await verifyFirebaseToken(request, env);
        return await readMedia(request, env, parts[1], parts[2], parts[3], responseCors);
      }
      if (request.method === "DELETE" && parts.length === 4 && parts[0] === "remove") {
        const { claims, token } = await verifyFirebaseToken(request, env);
        return await deleteMedia(env, claims, token, parts[1], parts[2], parts[3], responseCors);
      }
      return jsonResponse({ error: "The requested portfolio storage endpoint was not found." }, 404, responseCors);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status >= 500) console.error("Portfolio storage request failed:", error);
      return jsonResponse({ error: error.message || "Portfolio storage request failed." }, status, responseCors);
    }
  }
};
