# Beehiiv Subscriber Tagger — Setup Guide

## Welcome

This function auto-tags Beehiiv subscribers based on the article they signed up from — no extra form fields needed. When a subscriber signs up, Beehiiv fires a webhook, and this function reads the referring article's content tags to assign the right track (`business` or `lifestyle`) directly to the subscriber's profile.

By the end of this tutorial, you'll have it deployed and running in your own Firebase project.

## Create a Firebase project

You'll need a Firebase project on the **Blaze (pay-as-you-go) plan**. Cloud Functions require Blaze — the free Spark plan won't work.

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it (e.g. `beehiiv-subscriber-tagger`) → click through to create
3. Once created, click **Upgrade** in the bottom-left sidebar and switch to the **Blaze** plan

Note: Blaze charges only for usage. A webhook-triggered function like this typically costs less than $0.01/month.

## Connect your project

Find your project ID: Firebase console → ⚙️ Project settings → **Project ID**.

Run this in the terminal and follow the prompts to select your project:

```bash
firebase use --add
```

## Set secrets

Run each command below. When prompted, paste the value — it won't be visible as you type.

**Beehiiv webhook secret**
Where to find it: Beehiiv → Settings → Webhooks → create or view a webhook → the secret starts with `whsec_`

```bash
firebase functions:secrets:set BEEHIIV_WEBHOOK_SECRET
```

**Beehiiv API key**
Where to find it: Beehiiv → Settings → API → create a key

```bash
firebase functions:secrets:set BEEHIIV_API_KEY
```

**Beehiiv publication ID**
Where to find it: Beehiiv → Settings → Publication — your publication ID starts with `pub_`

```bash
firebase functions:secrets:set BEEHIIV_PUBLICATION_ID
```

Once all three are set, confirm with:

```bash
firebase functions:secrets:list
```

You should see `BEEHIIV_WEBHOOK_SECRET`, `BEEHIIV_API_KEY`, and `BEEHIIV_PUBLICATION_ID` listed.

## Install dependencies

```bash
npm install
```

## Deploy

```bash
firebase deploy --only functions
```

First deploy takes 2–3 minutes. You'll see a ✔ Deploy complete message when it's done.

## Configure Beehiiv

Once deployed, copy the function URL from the Firebase console (Functions → `tagSubscriber` → trigger URL), then:

1. Go to Beehiiv → Settings → Webhooks
2. Create a new webhook for the `subscriber.created` event
3. Paste your Firebase Function URL
4. Save — Beehiiv will show you the webhook secret (use this as `BEEHIIV_WEBHOOK_SECRET` if you haven't set it yet)

Also make sure your articles have content tags (`business` or `lifestyle`) set in Beehiiv before pointing the webhook — the function uses those tags to determine the track.

## Verify

1. Go to [Firebase console](https://console.firebase.google.com) → your project → **Functions**
2. Confirm `tagSubscriber` appears with a green status indicator
3. Click the function → **Logs** — you'll see a startup log entry confirming it's live

To test end-to-end: use Beehiiv's webhook test feature (Settings → Webhooks → Send test) and check the function logs for an incoming request.

🎉 You're done! New subscribers will be automatically tagged based on the article they signed up from.
