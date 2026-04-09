const BEEHIIV_API_URL = "https://api.beehiiv.com/v2";

async function getPostTags(slug, apiKey, pubId) {
  const url = new URL(`${BEEHIIV_API_URL}/publications/${pubId}/posts`);
  url.searchParams.set("slugs[]", slug);

  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`Beehiiv API error ${response.status} for slug: ${slug}`);
  }

  const body = await response.json();
  const posts = body?.data;
  if (!posts || posts.length === 0) {
    console.warn(`No post found for slug: ${slug}`);
    return null;
  }

  return posts[0].content_tags || [];
}

module.exports = { getPostTags };
