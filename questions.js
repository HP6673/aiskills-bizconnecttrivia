// AI trivia pool, grouped by category. Each game draws from every category
// (see ROUND_MIX in app.js: 1 movie, 2 brands, 2 capabilities), rotates through each
// category before repeating, and shuffles question and answer order.
// The first option in `a` is always the correct one; answers are shuffled at runtime.
window.QUESTIONS = [
  /* ---------- AI brands ---------- */
  {
    id: 1, cat: "AI Brands",
    q: "Which company created ChatGPT?",
    a: ["OpenAI", "Google", "Apple", "Meta"],
    fact: "ChatGPT launched in November 2022 and reached an estimated 100 million users in about two months."
  },
  {
    id: 2, cat: "AI Brands",
    q: "What is Google’s AI assistant called?",
    a: ["Gemini", "Copilot", "Siri", "Alexa"],
    fact: "Google’s chatbot launched as Bard in 2023 and was renamed Gemini in 2024."
  },
  {
    id: 3, cat: "AI Brands",
    q: "Microsoft’s AI assistant built into Windows and Office is called…",
    a: ["Copilot", "Clippy", "Cortana", "Gemini"],
    fact: "Throwback: Microsoft’s first famous helper was Clippy, the paperclip from late-1990s Office."
  },
  {
    id: 4, cat: "AI Brands",
    q: "Which company makes the AI assistant Claude?",
    a: ["Anthropic", "OpenAI", "Meta", "Microsoft"],
    fact: "Anthropic was founded in 2021 by a group of former OpenAI researchers."
  },
  {
    id: 5, cat: "AI Brands",
    q: "Siri is the voice assistant from which company?",
    a: ["Apple", "Amazon", "Google", "Microsoft"],
    fact: "Siri arrived on the iPhone 4S in 2011, years before most people had heard the word “chatbot.”"
  },
  {
    id: 6, cat: "AI Brands",
    q: "What do you say to wake up an Amazon Echo speaker?",
    a: ["“Alexa”", "“Hey Siri”", "“OK Google”", "“Hey Cortana”"],
    fact: "In 2025 Amazon introduced Alexa+, an upgraded Alexa powered by generative AI."
  },
  {
    id: 7, cat: "AI Brands",
    q: "Meta’s AI models share their name with which animal?",
    a: ["Llama", "Panda", "Falcon", "Dolphin"],
    fact: "Llama models power Meta AI, the assistant built into WhatsApp, Instagram and Facebook."
  },
  {
    id: 8, cat: "AI Brands",
    q: "Grok is the AI chatbot from which billionaire’s company?",
    a: ["Elon Musk", "Mark Zuckerberg", "Jeff Bezos", "Bill Gates"],
    fact: "Grok is made by Musk’s company xAI and is built into X, formerly Twitter."
  },
  {
    id: 9, cat: "AI Brands",
    q: "What does Apple call its AI features on iPhone, iPad and Mac?",
    a: ["Apple Intelligence", "Apple Brain", "iThink", "Siri Pro"],
    fact: "Apple Intelligence was announced in 2024. It can rewrite your texts, summarize notifications and create custom emoji called Genmoji."
  },
  {
    id: 10, cat: "AI Brands",
    q: "Which chip maker became one of the world’s most valuable companies thanks to the AI boom?",
    a: ["NVIDIA", "Intel", "Kodak", "BlackBerry"],
    fact: "NVIDIA’s graphics chips were built for video games, but they turned out to be perfect for training AI."
  },
  {
    id: 11, cat: "AI Brands",
    q: "What does the “GPT” in ChatGPT stand for?",
    a: ["Generative Pre-trained Transformer", "General Purpose Technology", "Global Processing Tool", "Guided Prediction Text"],
    fact: "The “Transformer” is an AI design that Google researchers introduced in 2017. It powers most modern chatbots."
  },
  {
    id: 12, cat: "AI Brands",
    q: "Sora, from OpenAI, is an AI tool that creates…",
    a: ["Videos", "Songs", "Spreadsheets", "Recipes"],
    fact: "Describe a scene like “a dog surfing at sunset” and Sora makes a video clip of it. Google’s rival tool is called Veo."
  },
  {
    id: 13, cat: "AI Brands",
    q: "The AI chatbot DeepSeek made headlines in early 2025. Which country is it from?",
    a: ["China", "Japan", "Germany", "Canada"],
    fact: "In January 2025 its app jumped to No. 1 on Apple’s US App Store, briefly knocking ChatGPT off the top spot."
  },
  {
    id: 14, cat: "AI Brands",
    q: "Which of these is NOT an AI chatbot?",
    a: ["Firefox", "ChatGPT", "Gemini", "Claude"],
    fact: "Firefox is a web browser from Mozilla. ChatGPT, Gemini and Claude are all AI chatbots."
  },
  {
    id: 15, cat: "AI Brands",
    q: "GitHub Copilot is an AI assistant that helps people…",
    a: ["Write computer code", "Fly airplanes", "Edit wedding photos", "Plan their meals"],
    fact: "GitHub is owned by Microsoft, which bought it in 2018."
  },
  {
    id: 16, cat: "AI Brands",
    q: "Midjourney and DALL·E are AI tools best known for creating…",
    a: ["Images", "Music", "Spreadsheets", "Emails"],
    fact: "DALL·E is made by OpenAI. Its name mashes up the artist Salvador Dalí and Pixar’s robot WALL·E."
  },

  /* ---------- What AI can do ---------- */
  {
    id: 17, cat: "What AI Can Do",
    q: "Which of these can an AI chatbot NOT do?",
    a: ["Taste your cooking", "Summarize a long email", "Translate a message", "Write a birthday poem"],
    fact: "AI is great with words, pictures and sound, but it has no taste buds. Ask it for a recipe, then do the tasting yourself!"
  },
  {
    id: 18, cat: "What AI Can Do",
    q: "When an AI confidently makes up information that isn’t true, it’s called a…",
    a: ["Hallucination", "Glitch", "Daydream", "Bluff"],
    fact: "That’s why it pays to double-check facts, numbers and quotes from AI. It can sound certain and still be wrong."
  },
  {
    id: 19, cat: "What AI Can Do",
    q: "Which job is AI really good at helping with today?",
    a: ["Drafting an email", "Being right 100% of the time", "Reading your mind", "Doing your laundry"],
    fact: "AI is a great starting point for emails, posts and reports. Always review the draft and add your personal touch."
  },
  {
    id: 20, cat: "What AI Can Do",
    q: "Point your phone’s camera at a menu in another language, and AI can…",
    a: ["Translate it instantly", "Order the food for you", "Tell you the chef’s name", "Pay the bill"],
    fact: "Google Translate’s camera mode translates signs, menus and labels right on your screen."
  },
  {
    id: 21, cat: "What AI Can Do",
    q: "Some AI tools can copy a person’s voice from…",
    a: ["A few seconds of audio", "Their handwriting", "A single photo", "Their email address"],
    fact: "Scammers use this trick. If a “family member” calls in a panic asking for money, hang up and call them back yourself."
  },
  {
    id: 22, cat: "What AI Can Do",
    q: "A realistic fake video of a real person, made with AI, is called a…",
    a: ["Deepfake", "Photobomb", "Meme", "Screen grab"],
    fact: "The name blends “deep learning” and “fake.” If a clip seems shocking, check a trusted source before you share it."
  },
  {
    id: 23, cat: "What AI Can Do",
    q: "Google’s Magic Eraser and Samsung’s Object Eraser use AI to…",
    a: ["Remove unwanted things from photos", "Delete your old photos", "Clear your browser history", "Erase text messages"],
    fact: "Magic Eraser debuted on Google’s Pixel 6 phones in 2021. Photobombers beware!"
  },
  {
    id: 24, cat: "What AI Can Do",
    q: "The AI assistants in Zoom and Microsoft Teams can…",
    a: ["Summarize the meeting for you", "Attend in person for you", "Fix your Wi-Fi", "Mute your boss forever"],
    fact: "Zoom’s assistant is called AI Companion. In Teams, it’s Microsoft Copilot."
  },
  {
    id: 25, cat: "What AI Can Do",
    q: "On many Android phones, “Circle to Search” lets you circle anything on screen to…",
    a: ["Search it with Google", "Delete it", "Send it to a friend", "Buy it automatically"],
    fact: "It launched in January 2024 on Samsung’s Galaxy S24 and Google’s Pixel 8 phones."
  },
  {
    id: 26, cat: "What AI Can Do",
    q: "Snap a photo of what’s in your fridge, and an assistant like ChatGPT or Gemini can…",
    a: ["Suggest recipes to make", "Cook dinner for you", "Wash the dishes", "Make the food last longer"],
    fact: "Today’s assistants are “multimodal”: they understand photos and your voice, not just typed text."
  },
  {
    id: 27, cat: "What AI Can Do",
    q: "The instructions you type to tell an AI what you want are called a…",
    a: ["Prompt", "Cookie", "Cache", "Pop-up"],
    fact: "Pro tip: the more detail and context you give in a prompt, the better the answer you usually get back."
  },
  {
    id: 28, cat: "What AI Can Do",
    q: "Which everyday feature has quietly used AI for years?",
    a: ["Email spam filters", "Pocket calculators", "Light switches", "Kitchen timers"],
    fact: "Google says Gmail’s filters block more than 99.9% of spam, phishing and malware."
  },
  {
    id: 29, cat: "What AI Can Do",
    q: "Spotify’s AI DJ feature…",
    a: ["Picks songs and chats between them", "Only plays 1980s hits", "Turns your voice into a song", "Plays one song on repeat"],
    fact: "The DJ’s voice is modeled on Xavier “X” Jernigan, a real person who works at Spotify."
  },
  {
    id: 30, cat: "What AI Can Do",
    q: "Apps like Suno use AI to create…",
    a: ["Songs, singing included", "Movie tickets", "Spreadsheets", "Weather forecasts"],
    fact: "Describe a style and a topic, like “a country song about my cat,” and it writes the lyrics, music and vocals."
  },

  /* ---------- AI at the movies (hard) ---------- */
  {
    id: 31, cat: "AI at the Movies", hard: true,
    q: "In the movie \u201cHer\u201d (2013), who is the voice of the AI, Samantha?",
    a: ["Scarlett Johansson", "Amy Adams", "Rooney Mara", "Olivia Wilde"],
    fact: "Samantha Morton originally recorded the role. Director Spike Jonze recast it with Johansson after filming wrapped."
  },
  {
    id: 32, cat: "AI at the Movies", hard: true,
    q: "What is the name of the humanoid AI in \u201cEx Machina\u201d (2014)?",
    a: ["Ava", "Eve", "Ada", "Joi"],
    fact: "Alicia Vikander played Ava, and the film beat Star Wars to win the Oscar for Best Visual Effects."
  },
  {
    id: 33, cat: "AI at the Movies", hard: true,
    q: "In the Terminator films, which company builds Skynet?",
    a: ["Cyberdyne Systems", "Tyrell Corporation", "Weyland-Yutani", "Omni Consumer Products"],
    fact: "The others are movie companies too: Tyrell is from Blade Runner, Weyland-Yutani from Alien and OCP from RoboCop."
  },
  {
    id: 34, cat: "AI at the Movies", hard: true,
    q: "In \u201cBlade Runner\u201d (1982), the artificial humans are called\u2026",
    a: ["Replicants", "Synths", "Hosts", "Cylons"],
    fact: "The film is based on Philip K. Dick\u2019s novel \u201cDo Androids Dream of Electric Sheep?\u201d"
  },
  {
    id: 35, cat: "AI at the Movies", hard: true,
    q: "In Pixar\u2019s \u201cWALL\u00b7E,\u201d what does the robot\u2019s name stand for?",
    a: ["Waste Allocation Load Lifter: Earth-Class", "World Automated Litter Lifter: Edition", "Waste And Landfill Loader: Electric", "Worldwide Automated Lifting Engine"],
    fact: "His robot crush has an acronym too: EVE stands for Extraterrestrial Vegetation Evaluator."
  },
  {
    id: 36, cat: "AI at the Movies", hard: true,
    q: "In \u201cI, Robot\u201d (2004), Will Smith\u2019s detective teams up with a robot named\u2026",
    a: ["Sonny", "Chappie", "Bishop", "David"],
    fact: "The film borrows Isaac Asimov\u2019s famous Three Laws of Robotics."
  },
  {
    id: 37, cat: "AI at the Movies", hard: true,
    q: "Steven Spielberg directed \u201cA.I. Artificial Intelligence\u201d (2001), but which director developed it for years?",
    a: ["Stanley Kubrick", "Alfred Hitchcock", "Ridley Scott", "James Cameron"],
    fact: "Kubrick worked on it for years and passed it to Spielberg. It was released two years after Kubrick died in 1999."
  },
  {
    id: 38, cat: "AI at the Movies", hard: true,
    q: "In \u201cThe Matrix\u201d (1999), what is the name of Morpheus\u2019s ship?",
    a: ["Nebuchadnezzar", "Nostromo", "Serenity", "Millennium Falcon"],
    fact: "It\u2019s named after a king of ancient Babylon. Nostromo is from Alien, Serenity from Firefly."
  },
  {
    id: 39, cat: "AI at the Movies", hard: true,
    q: "In \u201cAvengers: Age of Ultron,\u201d who creates the AI villain Ultron?",
    a: ["Tony Stark and Bruce Banner", "Hank Pym", "Nick Fury", "Thanos"],
    fact: "In the original Marvel comics, Ultron was built by Hank Pym, better known as Ant-Man."
  },
  {
    id: 40, cat: "AI at the Movies", hard: true,
    q: "In \u201cInterstellar\u201d (2014), the robot TARS has adjustable settings for\u2026",
    a: ["Honesty and humor", "Speed and strength", "Volume and brightness", "Loyalty and fear"],
    fact: "Early on, Cooper asks TARS to turn its humor setting down from 100% to 75%."
  },
  {
    id: 41, cat: "AI at the Movies", hard: true,
    q: "The robot Johnny 5 is the star of which 1986 movie?",
    a: ["Short Circuit", "Flight of the Navigator", "*batteries not included", "D.A.R.Y.L."],
    fact: "Johnny 5 starts out as military robot \u201cNumber 5\u201d until a lightning strike makes him come alive."
  },
  {
    id: 42, cat: "AI at the Movies", hard: true,
    q: "In \u201c2001: A Space Odyssey,\u201d what does the computer HAL refuse to open for Dave?",
    a: ["The pod bay doors", "The airlock", "The cargo hold", "The escape hatch"],
    fact: "HAL\u2019s reply, \u201cI\u2019m sorry, Dave. I\u2019m afraid I can\u2019t do that,\u201d is one of cinema\u2019s most famous lines."
  }
];
