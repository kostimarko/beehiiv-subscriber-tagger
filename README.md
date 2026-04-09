# Beehiiv Subscriber Tagger

Firebase Function that auto-tags Beehiiv subscribers based on the article they subscribed from — no extra form fields needed.

**Article:** [How to Automatically Tag Beehiiv Subscribers Based on Where They Came From](https://automation-almanac.com/p/...)

## How It Works

1. Subscriber signs up via a Beehiiv article
2. Beehiiv fires a `subscriber.created` webhook with `referring_site`
3. This function extracts the article slug, looks up its content tags, and writes the matching track (`business` or `lifestyle`) back to the subscriber
4. If no article match is found, it falls back to the subscriber's `subscription_type` custom field

## Deploy to Firebase

[![Open in Cloud Shell](https://gstatic.com/cloudssh/images/open-btn.svg)](https://ssh.cloud.google.com/cloudshell/editor?cloudshell_git_repo=https://github.com/kostimarko/beehiiv-subscriber-tagger&cloudshell_tutorial=tutorial.md)

**Before you click:** You'll need a Google account and a Firebase project on the [Blaze (pay-as-you-go) plan](https://firebase.google.com/pricing). Cloud Functions won't deploy on the free tier.

The button opens a browser-based terminal — no local installs required. The tutorial takes about 10 minutes.

> **Note:** Replace `OWNER/beehiiv-subscriber-tagger` in the button URL above with your actual GitHub username and repo name once you've published this project.

---

## Setup

### 1. Configure Beehiiv

- **Tag your articles:** Open each post in Beehiiv and add a content tag (`business` or `lifestyle`)
- **Add a custom field:** Subscribers → Custom Fields → create `subscription_type`
- **Create a webhook:** Settings → Webhooks → `subscriber.created` → paste your Firebase Function URL

### 2. Set Firebase secrets

```bash
firebase functions:secrets:set BEEHIIV_WEBHOOK_SECRET
firebase functions:secrets:set BEEHIIV_API_KEY
firebase functions:secrets:set BEEHIIV_PUBLICATION_ID
```

Values to use (see `.env.example` for the expected format):

- `BEEHIIV_WEBHOOK_SECRET` — from Beehiiv webhook settings, starts with `whsec_`
- `BEEHIIV_API_KEY` — from Beehiiv API settings
- `BEEHIIV_PUBLICATION_ID` — your publication ID, starts with `pub_`

### 3. Deploy

```bash
npm install
firebase deploy --only functions
```

### 4. Test locally

```bash
npm test       # runs signature verification unit tests
npm run serve  # starts Firebase emulator
```

## Gotchas

- **Use `req.rawBody` for HMAC** — Firebase parses the body before your handler sees it; `req.body` will produce a different hash than Beehiiv's signature
- **Log the first live delivery** — Beehiiv's payload may nest the subscription under `event.data` or at the top level; the code handles both but log it to confirm
- **Tag articles before pointing the webhook** — if a post has no content tags, the function silently falls through to the custom field check
