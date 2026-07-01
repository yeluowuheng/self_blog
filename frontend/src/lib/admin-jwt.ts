import crypto from "crypto";

function decodeBase64Url(value: string): Buffer {
  const padded = value + "=".repeat((4 - (value.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function verifyAdminJwt(token: string, secret: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [header, payload, signature] = parts;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${payload}`)
    .digest("base64url");

  if (signature.length !== expected.length) return false;

  const sigOk = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  );
  if (!sigOk) return false;

  try {
    const payloadJson = JSON.parse(decodeBase64Url(payload).toString("utf8")) as {
      exp?: number;
    };
    if (payloadJson.exp && Date.now() / 1000 > payloadJson.exp) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
