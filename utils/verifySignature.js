const crypto = require("crypto");

/**
 * Verifies a Svix webhook signature.
 * Svix signs: "<svix-id>.<svix-timestamp>.<rawBody>"
 * The svix-signature header may contain multiple space-separated "v1,<base64>" values.
 * Verification passes if any one of them matches.
 */
function verifySignature(rawBody, headers, secret) {
  const svixId = headers["svix-id"];
  const svixTimestamp = headers["svix-timestamp"];
  const svixSignature = headers["svix-signature"];

  if (!svixId || !svixTimestamp || !svixSignature || !secret) return false;

  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = crypto
    .createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");

  // svix-signature may have multiple space-separated signatures: "v1,<sig1> v1,<sig2>"
  const signatures = svixSignature.split(" ");
  return signatures.some((sig) => {
    const [, sigValue] = sig.split(",");
    if (!sigValue) return false;
    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sigValue));
    } catch {
      return false;
    }
  });
}

module.exports = { verifySignature };
