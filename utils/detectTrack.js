function extractSlug(referringSite) {
  const match = referringSite && referringSite.match(/\/p\/([^/?#]+)/);
  return match ? match[1] : null;
}

function getCustomFieldValue(customFields, fieldName) {
  if (!Array.isArray(customFields)) return null;
  const field = customFields.find((f) => f.name === fieldName);
  return field ? field.value : null;
}

function tagsToTrack(contentTags) {
  if (!Array.isArray(contentTags) || contentTags.length === 0) return null;
  const hasWork = contentTags.includes("business");
  const hasLife = contentTags.includes("lifestyle");
  if (hasWork) return "business";
  if (hasLife) return "lifestyle";
  return null;
}

async function detectTrack(payload, getPostTagsFn) {
  const { referring_site, custom_fields } = payload;

  if (referring_site && referring_site.includes("/p/")) {
    const slug = extractSlug(referring_site);
    if (slug) {
      const contentTags = await getPostTagsFn(slug);
      const track = tagsToTrack(contentTags);
      if (track) return track;
    }
  }

  const trackPref = getCustomFieldValue(custom_fields, "subscription_type");
  if (trackPref) {
    const normalized = trackPref.toLowerCase();
    if (["business", "lifestyle"].includes(normalized)) return normalized;
  }

  return null;
}

module.exports = { detectTrack, extractSlug, tagsToTrack };
