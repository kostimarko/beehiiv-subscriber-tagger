const { verifySignature } = require("../utils/verifySignature");
const crypto = require("crypto");

const RAW_SECRET = crypto.randomBytes(32);
const SECRET = "whsec_" + RAW_SECRET.toString("base64");

const SVIX_ID = "msg_test123";
const SVIX_TIMESTAMP = "1775508613";
const BODY = JSON.stringify({ type: "subscription.created" });

function makeHeaders(body, secret, { id = SVIX_ID, timestamp = SVIX_TIMESTAMP } = {}) {
  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const signedContent = `${id}.${timestamp}.${body}`;
  const sig = crypto.createHmac("sha256", secretBytes).update(signedContent).digest("base64");
  return {
    "svix-id": id,
    "svix-timestamp": timestamp,
    "svix-signature": `v1,${sig}`,
  };
}

describe("verifySignature", () => {
  it("returns true for a valid signature", () => {
    const headers = makeHeaders(BODY, SECRET);
    expect(verifySignature(BODY, headers, SECRET)).toBe(true);
  });

  it("returns false for wrong secret", () => {
    const wrongSecret = "whsec_" + crypto.randomBytes(32).toString("base64");
    const headers = makeHeaders(BODY, wrongSecret);
    expect(verifySignature(BODY, headers, SECRET)).toBe(false);
  });

  it("returns false for tampered body", () => {
    const headers = makeHeaders(BODY, SECRET);
    expect(verifySignature(BODY + "tampered", headers, SECRET)).toBe(false);
  });

  it("returns false when svix headers are missing", () => {
    expect(verifySignature(BODY, {}, SECRET)).toBe(false);
  });

  it("returns false when secret is missing", () => {
    const headers = makeHeaders(BODY, SECRET);
    expect(verifySignature(BODY, headers, null)).toBe(false);
  });

  it("accepts multiple signatures in svix-signature header", () => {
    const headers = makeHeaders(BODY, SECRET);
    headers["svix-signature"] = `v1,invalidsig ${headers["svix-signature"]}`;
    expect(verifySignature(BODY, headers, SECRET)).toBe(true);
  });
});
