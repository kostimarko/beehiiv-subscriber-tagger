const BEEHIIV_API_URL = "https://api.beehiiv.com/v2";

async function applyTrack(subscriptionId, track, apiKey, pubId) {
  const url = `${BEEHIIV_API_URL}/publications/${pubId}/subscriptions/${subscriptionId}`;
  const options = {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      custom_fields: [{ name: "track", value: track }],
    }),
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Beehiiv API error ${response.status} for subscriber ${subscriptionId}`);
    const data = await response.json();
    console.log(`Applied track="${track}" to subscriber ${subscriptionId}`);
    return data;
  } catch (firstErr) {
    // retry once — Beehiiv's API occasionally hiccups
    console.warn(`applyTrack first attempt failed: ${firstErr.message}. Retrying...`);
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Beehiiv API error ${response.status} for subscriber ${subscriptionId}`);
    const data = await response.json();
    console.log(`Applied track="${track}" to subscriber ${subscriptionId} (retry)`);
    return data;
  }
}

module.exports = { applyTrack };
