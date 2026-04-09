const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { verifySignature } = require("./utils/verifySignature");
const { detectTrack } = require("./utils/detectTrack");
const { getPostTags } = require("./utils/getPostTags");
const { applyTrack } = require("./utils/applyTrack");

const BEEHIIV_WEBHOOK_SECRET = defineSecret("BEEHIIV_WEBHOOK_SECRET");
const BEEHIIV_API_KEY = defineSecret("BEEHIIV_API_KEY");
const BEEHIIV_PUBLICATION_ID = defineSecret("BEEHIIV_PUBLICATION_ID");

exports.tagSubscriber = onRequest({ secrets: [BEEHIIV_WEBHOOK_SECRET, BEEHIIV_API_KEY, BEEHIIV_PUBLICATION_ID] }, async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  // req.rawBody is the unparsed body string — required for accurate HMAC
  if (!req.rawBody) console.warn("req.rawBody unavailable — falling back to JSON.stringify(req.body); HMAC may not match");
  const rawBody = req.rawBody ? req.rawBody.toString("utf8") : JSON.stringify(req.body);

  if (!verifySignature(rawBody, req.headers, BEEHIIV_WEBHOOK_SECRET.value())) {
    console.error("Webhook signature verification failed");
    return res.status(401).send("Unauthorized");
  }

  // NOTE: Log req.body on the first live webhook delivery to confirm the exact
  // payload shape. Beehiiv may nest the subscription under event.data or send it
  // at the top level. Adjust the destructuring below if needed.
  const event = req.body;
  const subscription = event.data || event;
  const { id: subscriptionId, referring_site, custom_fields } = subscription;

  if (!subscriptionId) {
    console.error("Webhook payload missing subscription id", { event });
    return res.status(400).send("Bad Request");
  }

  const getTagsFn = (slug) => getPostTags(slug, BEEHIIV_API_KEY.value(), BEEHIIV_PUBLICATION_ID.value());

  let track;
  try {
    track = await detectTrack(
      { referring_site, custom_fields: custom_fields || [] },
      getTagsFn,
    );
  } catch (err) {
    console.error(`detectTrack failed for subscriber ${subscriptionId}: ${err.message}`);
    return res.status(200).json({ subscriber_id: subscriptionId, tagged: false });
  }

  if (!track) {
    console.info(`No track detected for subscriber ${subscriptionId} — skipping`);
    return res.status(200).json({ subscriber_id: subscriptionId, tagged: false });
  }

  try {
    await applyTrack(subscriptionId, track, BEEHIIV_API_KEY.value(), BEEHIIV_PUBLICATION_ID.value());
  } catch (err) {
    console.error(`applyTrack failed for subscriber ${subscriptionId} after retry: ${err.message}`);
    return res.status(200).json({ subscriber_id: subscriptionId, tagged: false });
  }

  return res.status(200).json({ subscriber_id: subscriptionId, track });
});
