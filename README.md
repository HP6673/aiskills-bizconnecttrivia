# Can you beat the bot? · AI-Skills.work

A mobile-first game with 5 mini demos of everyday business tasks that AI can automate. Live at https://hp6673.github.io/aiskills-bizconnecttrivia/.

In each task you do the work yourself against a clock, tap the AI button, watch a 2-3 second "AI is on it" spinner, and then see the AI's result:

| Task | You do | AI shows |
| --- | --- | --- |
| The Upset Customer | Type a reply to an email about a broken order | A full reply draft |
| Inbox Overload | Label 6 messages Urgent / Lead / Support / Junk | The inbox sorted, ranked and scored against your picks |
| Paperwork Pileup | Copy 4 fields from an invoice | All fields plus extras, with your answers checked |
| Meeting Mayhem | List the to-dos from a team chat | A recap, owners and due dates, and which to-dos you caught |
| Post It, Now! | Write an Instagram caption | A caption with swappable opening lines |

Each task ends with a You vs. AI scoreboard and a badge. After all 5, a report card estimates how much time these tasks take in a typical week at your pace. Progress is saved on the device.

The AI results are pre-written, so nothing is sent anywhere and it works offline. It's a static site with no build step:

- `index.html`: the page and its link-preview tags
- `demos.js`: the 5 scenarios, their wording and the AI answers (edit this to change content)
- `app.js`: game logic, timers and screens
- `share.js`: the share panel and the images, GIF and video it makes
- `styles.css`: all styles
- `assets/`: logo, favicon, brand font and the link-preview image (`og.png`)

The old trivia quiz has been removed. Old `/1/` links redirect to the root.

## Sharing

The report card has a share panel, and "Challenge a friend" on the home screen and "Share" on each badge open the same panel as a sheet. Everything is drawn in the browser, so it works offline and no server is needed. Once a player has finished a task, it shows their own score: how many tasks they did and how many times faster AI was. Before that, it shows a general invitation.

| Format | File | Made for |
| --- | --- | --- |
| Post | 1080×1080 PNG | Feeds, group chats, LinkedIn |
| Story | 1080×1920 PNG | Instagram, Facebook and WhatsApp Stories |
| Reel | 8-second 720×1280 video with a count-up animation | Instagram Reels, TikTok, YouTube Shorts |
| GIF | 400×400 looping GIF | iMessage, Slack, X, Discord |

On phones, **Share** opens the phone's share sheet with the file attached, ready to pick an app. Where that isn't supported (most desktop browsers), the file downloads instead, and for Post and GIF the caption and link are copied too.

Below the formats are one-tap link buttons: WhatsApp, Messages, Instagram, TikTok, X, Facebook, LinkedIn, Threads, Telegram, Email and Copy link. Each link carries `?ref=<platform>`, so you can see in analytics where visits came from.

Instagram and TikTok have no web link for posting, so their buttons make the Story image (Instagram) or the Reel (TikTok) and open the share sheet. The link is copied too, so it can go in a link sticker or caption.

Good to know:

- The Reel is recorded live in the browser, so it takes about 8 seconds. Recent Safari and Chrome make MP4. Older browsers make WebM, which a few apps won't accept. The Reel tab is hidden on browsers that can't record video.
- Apps cache link previews. After changing `assets/og.png`, raise the `?v=` number on the `og:image` and `twitter:image` tags in `index.html` so apps fetch the new one.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## QR code and sign

The `qr/` folder links to https://hp6673.github.io/aiskills-bizconnecttrivia/, so codes that were already printed open the game:

- `quiz-qr.png`: 1960px PNG with the AI-Skills mark in the center, for screens, slides and social posts.
- `quiz-qr.svg`: plain vector version for printers (scales to any size).
- `quiz-qr-sign-letter.pdf` / `.png`: print-ready 8.5×11 in "Can you beat the bot?" sign that says "Scan to play".

The code uses high error correction, so the center logo doesn't affect scanning. Print it at least 2 cm (about 1 in) wide. Bigger is better for signs people scan from a distance.

## Rebuild the link preview and sign

`assets/og.png` and the sign are made by one script (needs Node and Playwright):

```bash
node tools/build-share-assets.js
```

Change the wording in the HTML templates at the top of `tools/build-share-assets.js`. The script stops with an error if the sign's content would overlap its footer.
