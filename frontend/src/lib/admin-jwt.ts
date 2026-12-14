import crypto from "crypto";

// 后端 jjwt 会按密钥长度自动选择 HS256 / HS384 / HS512，这里按 token 头的 alg 校验（只允许这三种）
const HMAC_ALGS = new Map<string, string>([
  ["HS256", "sha256"],
  ["HS384", "sha384"],
  ["HS512", "sha512"],
]);

function decodeBase64Url(value: string): Buffer {
  const padded = value + "=".repeat((4 - (value.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function verifyAdminJwt(token: string, secret: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [header, payload, signature] = parts;
  let hashAlg: string | undefined;
  try {
    const headerJson = JSON.parse(decodeBase64Url(header).toString("utf8")) as {
      alg?: unknown;
    };
    if (typeof headerJson.alg !== "string") return false;
    hashAlg = HMAC_ALGS.get(headerJson.alg);
  } catch {
    return false;
  }
  if (!hashAlg) return false;

  const expected = crypto
    .createHmac(hashAlg, secret)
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
