// Content for the "Can you beat the bot?" demos. Each task: the player does it by hand
// (against a clock), then hands it to "AI" (a 2-3 second spinner) and sees a pre-written
// AI result. Rendering for each `id` lives in app.js; everything you'd want to reword is here.
//
// perWeek + typicalSecs feed the report card's time estimate. typicalSecs is used when a
// player skips a task, so the estimate still makes sense.
window.DEMOS = [
  /* ---------- 1. Customer email ---------- */
  {
    id: "email",
    emoji: "✉️",
    title: "The Upset Customer",
    blurb: "Reply to an email about a broken order",
    mission: "Dana’s order arrived broken. Write a reply that keeps her as a customer.",
    cta: "Let AI write it",
    locked: "Type your reply to unlock AI",
    badge: { emoji: "💌", name: "Customer Hero" },
    perWeek: 20, typicalSecs: 240, unit: "customer emails",
    tools: "Gemini in Gmail, Copilot in Outlook, ChatGPT or Claude",
    steps: ["Reading Dana’s email", "Spotting what she needs", "Writing a warm reply"],
    email: {
      from: "Dana Whitfield",
      initials: "DW",
      time: "9:41 AM",
      subject: "Order #4471 arrived broken 😞",
      body: [
        "Hi there,",
        "My order came today and 2 of the 6 mugs were cracked in the box. I bought them for a dinner party this Saturday, so I really need the full set.",
        "What can you do? Kind of disappointed, honestly.",
        "Dana"
      ]
    },
    ai: {
      subject: "Re: Order #4471 arrived broken",
      text:
`Hi Dana,

I’m so sorry your mugs arrived cracked, especially with your dinner party this weekend. That’s not the experience we want you to have.

Here’s how we’ll make it right:
• 2 replacement mugs go out today by express shipping, so they’ll arrive by Friday. I’ll send tracking within the hour.
• No need to return the broken ones. Please recycle them carefully.
• I’ve added a 15% credit to your account for the trouble.

If anything else comes up before Saturday, just reply here and I’ll take care of it personally.

Warmly,
[Your name]
[Your shop]`,
      insights: [
        "📅 Spotted the Saturday deadline",
        "😞 Picked up the frustration, so it apologized first",
        "🚚 Solved the problem: replacements by Friday",
        "🎁 Added a goodwill gesture"
      ]
    }
  },

  /* ---------- 2. Inbox triage ---------- */
  {
    id: "triage",
    emoji: "📥",
    title: "Inbox Overload",
    blurb: "Sort 6 new messages before they pile up",
    mission: "It’s 8 a.m. and 6 messages just landed. Tap a label for each one.",
    cta: "Let AI sort them",
    locked: "Sort all 6 to unlock AI",
    badge: { emoji: "📥", name: "Inbox Zero" },
    perWeek: 5, typicalSecs: 150, unit: "inbox sorts",
    tools: "Gemini in Gmail, Copilot in Outlook, or an automation tool like Zapier",
    steps: ["Reading 6 messages", "Checking what’s time-sensitive", "Ranking what to do first"],
    labels: [
      { id: "urgent", emoji: "🔥", name: "Urgent" },
      { id: "lead", emoji: "💰", name: "Lead" },
      { id: "support", emoji: "🛠️", name: "Support" },
      { id: "junk", emoji: "🗑️", name: "Junk" }
    ],
    // Listed in arrival order. `rank` is the AI's "do this first" order.
    messages: [
      {
        from: "Priya Nair", initials: "PN", hue: 280, time: "7:12",
        subject: "Quote for 40 holiday gift boxes?",
        preview: "Our dental office wants gift boxes for patients. Can you send pricing by Friday?",
        label: "lead", rank: 3,
        why: "40-box order with a Friday deadline. Send your price sheet today."
      },
      {
        from: "Prize Center", initials: "PC", hue: 0, time: "7:30",
        subject: "🎉 You’ve been selected for a $500 gift card!!",
        preview: "Claim within 24 hours by confirming your bank details here…",
        label: "junk", rank: 6,
        why: "Classic scam: asks for bank details. Deleted and reported."
      },
      {
        from: "Carlos (Landlord)", initials: "CL", hue: 25, time: "7:41",
        subject: "Leak in the unit above your shop",
        preview: "Plumber is coming at 2pm today. Someone needs to let him into the back room.",
        label: "urgent", rank: 2,
        why: "Someone has to be there at 2pm today. Added to your calendar."
      },
      {
        from: "Jordan Tate", initials: "JT", hue: 200, time: "7:48",
        subject: "Where’s my order? #5120",
        preview: "Tracking hasn’t updated in 4 days. Is it lost?",
        label: "support", rank: 4,
        why: "Drafted a reply with the latest tracking from the carrier."
      },
      {
        from: "Alex (Front counter)", initials: "AX", hue: 150, time: "7:55",
        subject: "Card reader is down!!",
        preview: "Won’t connect. 5 customers in line right now, what do I do?",
        label: "urgent", rank: 1,
        why: "Customers are waiting right now. Sent Alex the backup-reader steps."
      },
      {
        from: "Bean There Café", initials: "BT", hue: 45, time: "8:03",
        subject: "Could we stock your candles?",
        preview: "Our customers keep asking where to buy them. Open to wholesale?",
        label: "lead", rank: 5,
        why: "New wholesale channel. Drafted a reply with your wholesale terms."
      }
    ],
    insights: [
      "✍️ Drafted replies for 4 messages",
      "🚩 Caught 1 scam asking for bank details",
      "📅 Put the 2pm plumber on your calendar"
    ]
  },

  /* ---------- 3. Invoice data entry ---------- */
  {
    id: "invoice",
    emoji: "🧾",
    title: "Paperwork Pileup",
    blurb: "Type up an invoice for the books",
    mission: "A supplier invoice just came in. Copy the 4 key details into your books.",
    cta: "Let AI read it",
    locked: "Fill in all 4 to unlock AI",
    badge: { emoji: "🧾", name: "Paperwork Slayer" },
    perWeek: 10, typicalSecs: 120, unit: "invoices",
    tools: "a photo in ChatGPT, Claude or Gemini, or the receipt scanner in your accounting app",
    steps: ["Scanning the invoice", "Finding the key fields", "Double-checking the math"],
    invoice: {
      vendor: "Greenleaf",
      vendorSub: "Paper Supply Co.",
      address: "1420 Mill Rd, Suite 3",
      number: "INV-20931",
      date: "11/18/2026",
      billTo: "Your Shop Co.",
      lines: [
        { item: "Kraft gift boxes (case of 50)", qty: 4, price: 38.5 },
        { item: "Tissue paper, ivory (ream)", qty: 6, price: 12.25 },
        { item: "Shipping labels 4×6 (roll)", qty: 3, price: 18 }
      ],
      taxRate: 0.08,
      terms: "Net 30"
    },
    fields: [
      { id: "vendor", label: "Vendor", placeholder: "Company name" },
      { id: "number", label: "Invoice #", placeholder: "e.g. INV-0000" },
      { id: "date", label: "Invoice date", placeholder: "MM/DD/YYYY" },
      { id: "total", label: "Total due", placeholder: "$0.00", inputmode: "decimal" }
    ],
    ai: {
      record: [
        { label: "Vendor", value: "Greenleaf Paper Supply Co.", check: "vendor" },
        { label: "Invoice #", value: "INV-20931", check: "number" },
        { label: "Invoice date", value: "Nov 18, 2026", check: "date" },
        { label: "Total due", value: "$304.02", check: "total" },
        { label: "Due date", value: "Dec 18, 2026 (Net 30)" },
        { label: "Tax (8%)", value: "$22.52" },
        { label: "Category", value: "Packaging & shipping supplies" },
        { label: "Line items", value: "3 items, 13 units" }
      ],
      insights: [
        "✅ Math checks out: $281.50 + $22.52 = $304.02",
        "📅 Payment reminder set for Dec 11",
        "📤 Ready to send to your accounting software"
      ]
    }
  },

  /* ---------- 4. Meeting notes ---------- */
  {
    id: "meeting",
    emoji: "📝",
    title: "Meeting Mayhem",
    blurb: "Pull the to-dos out of a messy team chat",
    mission: "Your team just planned a holiday pop-up. Who’s doing what, and by when?",
    cta: "Let AI take notes",
    locked: "List a few to-dos to unlock AI",
    badge: { emoji: "📝", name: "Meeting Master" },
    perWeek: 3, typicalSecs: 300, unit: "meetings",
    tools: "Zoom AI Companion, Copilot in Teams, Gemini in Google Meet or Otter.ai",
    steps: ["Listening to the call", "Finding every to-do", "Matching owners and dates"],
    call: { title: "Holiday pop-up planning", length: "6 min call" },
    transcript: [
      { who: "Maria", hue: 330, text: "OK, quick one. The holiday pop-up is Dec 14. Where are we?" },
      { who: "Devon", hue: 200, text: "Booth’s confirmed! I still need to order the banner. I’ll do it by Friday." },
      { who: "Aisha", hue: 150, text: "We’re low on candles. I can call the supplier tomorrow." },
      { who: "Maria", hue: 330, text: "Good. And we never posted about it on Instagram." },
      { who: "Devon", hue: 200, text: "Ugh, right. Aisha’s way better at that than me 😅" },
      { who: "Aisha", hue: 150, text: "Fine, I’ll post on Monday. I need photos though." },
      { who: "Maria", hue: 330, text: "I’ll take photos this weekend. Oh, and someone needs a card reader for the booth." },
      { who: "Devon", hue: 200, text: "I’ll bring the spare one from the shop." }
    ],
    // `keys`: word starts that count as catching this to-do in the player's notes.
    ai: {
      summary: "The Dec 14 pop-up is on track. The booth is confirmed; the banner, candle stock, Instagram post, photos and a card reader are still open.",
      actions: [
        { who: "Devon", what: "Order the booth banner", when: "Fri", keys: ["banner", "sign"] },
        { who: "Aisha", what: "Call supplier to restock candles", when: "Tomorrow", keys: ["candle", "supplier", "stock", "restock", "inventory"] },
        { who: "Maria", what: "Take product photos", when: "This weekend", keys: ["photo", "pic", "image"] },
        { who: "Aisha", what: "Post the pop-up on Instagram", when: "Mon", keys: ["instagram", "insta", "ig", "post", "social"] },
        { who: "Devon", what: "Bring the spare card reader", when: "By Dec 14", keys: ["card", "reader", "payment"] }
      ],
      risk: "⚠️ Heads up: Aisha’s Monday post depends on Maria’s weekend photos.",
      insights: [
        "📤 Recap ready to send to the team",
        "📅 Due dates added to everyone’s calendar"
      ]
    }
  },

  /* ---------- 5. Social post ---------- */
  {
    id: "social",
    emoji: "📣",
    title: "Post It, Now!",
    blurb: "Write an Instagram post for your big sale",
    mission: "Your Holiday Open House is this Saturday. Write the Instagram caption.",
    cta: "Let AI write it",
    locked: "Write your caption to unlock AI",
    badge: { emoji: "📣", name: "Caption Star" },
    perWeek: 3, typicalSecs: 480, unit: "social posts",
    tools: "ChatGPT, Claude, Gemini, Meta AI or Canva’s Magic Write",
    steps: ["Reading the brief", "Finding a catchy hook", "Adding emojis and hashtags"],
    brief: [
      ["🗓️", "Holiday Open House, this Saturday"],
      ["⏰", "10am to 4pm"],
      ["🏷️", "20% off everything in the store"],
      ["☕", "Free hot cocoa, 10am to noon"],
      ["🎀", "Free gift wrapping all day"]
    ],
    handle: "yourshop",
    ai: {
      hooks: [
        "✨ You’re invited: our Holiday Open House! ✨",
        "🎄 Your whole holiday list, done in one stop.",
        "☕ Free cocoa AND 20% off? Say less.",
        "📣 One day only: 20% off the entire shop!"
      ],
      body:
`This Saturday, 10am–4pm, come shop local and take 20% off EVERYTHING in the store. 🎁

☕ Free hot cocoa from 10am to noon
🎀 Free gift wrapping all day
🛍️ Cross off your whole list in one stop

Bring a friend, grab a cocoa, and let us help you find something they’ll love. See you Saturday! ❤️

#ShopLocal #HolidayOpenHouse #SmallBusiness #GiftIdeas #HolidayShopping`,
      insights: [
        "📧 Also wrote the email subject: “20% off + free cocoa this Saturday ☕”",
        "📱 Also wrote a Story: “Sat 10–4 · 20% off everything”",
        "📘 Also wrote a matching Facebook event post"
      ]
    }
  }
];
