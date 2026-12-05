// AI trivia pool: 30 questions, 5 are drawn at random each game.
// The first option in `a` is always the correct one; answers are shuffled at runtime.
window.QUESTIONS = [
  {
    id: 1, cat: "AI Basics",
    q: "What does “AI” stand for?",
    a: ["Artificial Intelligence", "Automated Internet", "Advanced Interface", "Algorithmic Information"],
    fact: "AI is any computer system doing things that normally take human smarts, like understanding language or recognizing faces."
  },
  {
    id: 2, cat: "Tech Giants",
    q: "Which company created ChatGPT?",
    a: ["OpenAI", "Google", "Apple", "Meta"],
    fact: "OpenAI also makes the image generator DALL·E and the video tool Sora."
  },
  {
    id: 3, cat: "Everyday AI",
    q: "What is the name of Apple’s voice assistant?",
    a: ["Siri", "Alexa", "Cortana", "Bixby"],
    fact: "Siri arrived on the iPhone 4S in 2011, years before most people had heard the word “chatbot.”"
  },
  {
    id: 4, cat: "Everyday AI",
    q: "Amazon’s voice assistant that lives inside Echo speakers is called…",
    a: ["Alexa", "Siri", "Echo Ellie", "Jeeves"],
    fact: "Alexa launched with the first Echo in 2014. The hard “x” sound in the name makes it easier for the device to hear."
  },
  {
    id: 5, cat: "AI Lingo",
    q: "What does the “GPT” in ChatGPT stand for?",
    a: ["Generative Pre-trained Transformer", "General Purpose Technology", "Global Processing Tool", "Guided Prediction Text"],
    fact: "The “Transformer” is an AI design that Google researchers introduced in 2017. It powers most modern chatbots."
  },
  {
    id: 6, cat: "AI Lingo",
    q: "When an AI confidently makes up information that isn’t true, it’s called a…",
    a: ["Hallucination", "Glitch", "Daydream", "Bluff"],
    fact: "That’s why it pays to double-check facts, numbers and quotes from AI. It can sound certain and still be wrong."
  },
  {
    id: 7, cat: "AI History",
    q: "The famous test of whether a machine can pass for a human in conversation is named after…",
    a: ["Alan Turing", "Albert Einstein", "Steve Jobs", "Isaac Newton"],
    fact: "Turing proposed his “imitation game” in 1950. He also helped crack Nazi codes during World War II."
  },
  {
    id: 8, cat: "AI History",
    q: "In 1997, IBM’s computer Deep Blue beat the world champion at which game?",
    a: ["Chess", "Checkers", "Poker", "Scrabble"],
    fact: "Deep Blue defeated world champion Garry Kasparov in a six-game match."
  },
  {
    id: 9, cat: "AI History",
    q: "IBM’s Watson beat human champions on which TV game show in 2011?",
    a: ["Jeopardy!", "Wheel of Fortune", "Who Wants to Be a Millionaire?", "Family Feud"],
    fact: "Ken Jennings wrote under his final answer: “I, for one, welcome our new computer overlords.”"
  },
  {
    id: 10, cat: "Tech Giants",
    q: "What is Google’s AI assistant called today?",
    a: ["Gemini", "Copilot", "Cortana", "Llama"],
    fact: "Google’s chatbot launched as Bard and was renamed Gemini in 2024."
  },
  {
    id: 11, cat: "Tech Giants",
    q: "Microsoft’s AI assistant built into Windows and Office is called…",
    a: ["Copilot", "Clippy", "Cortana", "Navigator"],
    fact: "Throwback: Microsoft’s first famous helper was Clippy, the paperclip from late-1990s Office."
  },
  {
    id: 12, cat: "AI Lingo",
    q: "The instructions you type to tell an AI what you want are called a…",
    a: ["Prompt", "Cookie", "Cache", "Pop-up"],
    fact: "Pro tip: the more detail and context you give in a prompt, the better the answer you usually get back."
  },
  {
    id: 13, cat: "AI Lingo",
    q: "A realistic fake video of a real person, made with AI, is known as a…",
    a: ["Deepfake", "Photobomb", "Meme", "Screen grab"],
    fact: "The name blends “deep learning” and “fake.” If a clip seems shocking, check a trusted source before you share it."
  },
  {
    id: 14, cat: "Pop Culture",
    q: "What is the name of the eerie computer in the film “2001: A Space Odyssey”?",
    a: ["HAL 9000", "Skynet", "WALL-E", "Ultron"],
    fact: "HAL’s calm “I’m sorry, Dave. I’m afraid I can’t do that” is one of cinema’s most famous lines. The film came out in 1968."
  },
  {
    id: 15, cat: "Pop Culture",
    q: "In the Terminator movies, the AI that turns against humanity is called…",
    a: ["Skynet", "The Matrix", "HAL", "Cyberdyne"],
    fact: "Cyberdyne Systems is the company in the films that builds Skynet, so that option was a sneaky one."
  },
  {
    id: 16, cat: "Pop Culture",
    q: "Tony Stark’s AI assistant in the Iron Man movies is called…",
    a: ["J.A.R.V.I.S.", "Alfred", "K.I.T.T.", "Data"],
    fact: "J.A.R.V.I.S. stands for “Just A Rather Very Intelligent System.”"
  },
  {
    id: 17, cat: "Everyday AI",
    q: "When Netflix or Spotify suggests what to watch or hear next, who’s doing the picking?",
    a: ["A recommendation algorithm", "A random shuffle", "A staff member picking for you", "Your internet provider"],
    fact: "Netflix has said most of what people watch on it is found through its recommendations."
  },
  {
    id: 18, cat: "Everyday AI",
    q: "Those “click every square with a traffic light” puzzles are called…",
    a: ["CAPTCHAs", "Cookies", "Firewalls", "Pop-ups"],
    fact: "CAPTCHA stands for “Completely Automated Public Turing test to tell Computers and Humans Apart.”"
  },
  {
    id: 19, cat: "AI Tools",
    q: "Midjourney and DALL·E are AI tools best known for creating…",
    a: ["Images", "Music", "Spreadsheets", "Emails"],
    fact: "Type something like “a cat astronaut eating pizza” and these tools draw it in seconds."
  },
  {
    id: 20, cat: "Tech Giants",
    q: "Which company makes the AI assistant Claude?",
    a: ["Anthropic", "OpenAI", "Amazon", "Microsoft"],
    fact: "Anthropic was founded in 2021 by a group of former OpenAI researchers."
  },
  {
    id: 21, cat: "Pop Culture",
    q: "In the 2013 movie “Her,” Joaquin Phoenix’s character falls in love with…",
    a: ["An AI operating system", "A robot", "A hologram", "A video game character"],
    fact: "The AI, named Samantha, is voiced by Scarlett Johansson."
  },
  {
    id: 22, cat: "Tech Giants",
    q: "Which chip maker became one of the world’s most valuable companies thanks to the AI boom?",
    a: ["NVIDIA", "Intel", "Kodak", "BlackBerry"],
    fact: "NVIDIA’s graphics chips were built for video games, but they turned out to be perfect for training AI."
  },
  {
    id: 23, cat: "AI Basics",
    q: "What does “machine learning” mean?",
    a: ["Computers learn patterns from examples", "Machines that build other machines", "Robots that repair themselves", "Teaching people to use computers"],
    fact: "Instead of writing every rule by hand, you show the computer lots of examples and it figures out the patterns."
  },
  {
    id: 24, cat: "Everyday AI",
    q: "Unlocking your phone just by looking at it uses AI-powered…",
    a: ["Facial recognition", "GPS tracking", "Bluetooth", "Autocorrect"],
    fact: "Apple says the chance a random person could unlock your iPhone with Face ID is less than 1 in 1,000,000."
  },
  {
    id: 25, cat: "Everyday AI",
    q: "Which everyday feature has quietly used AI for years?",
    a: ["Email spam filters", "Pocket calculators", "Light switches", "Kitchen timers"],
    fact: "Google says Gmail’s filters block more than 99.9% of spam, phishing and malware."
  },
  {
    id: 26, cat: "AI History",
    q: "Roughly how long did ChatGPT take to reach 100 million users?",
    a: ["About 2 months", "About 2 years", "About 5 years", "About 10 years"],
    fact: "At the time, analysts called it the fastest-growing consumer app ever."
  },
  {
    id: 27, cat: "AI History",
    q: "In what year was ChatGPT released to the public?",
    a: ["2022", "2016", "2019", "2024"],
    fact: "ChatGPT launched on November 30, 2022, as a free “research preview.”"
  },
  {
    id: 28, cat: "AI History",
    q: "The term “artificial intelligence” was coined in which decade?",
    a: ["The 1950s", "The 1980s", "The 1990s", "The 2010s"],
    fact: "Computer scientist John McCarthy coined it for a summer workshop at Dartmouth College in 1956."
  },
  {
    id: 29, cat: "AI History",
    q: "In 2016, Google DeepMind’s AlphaGo beat a world champion at which board game?",
    a: ["Go", "Chess", "Checkers", "Monopoly"],
    fact: "AlphaGo beat Lee Sedol 4 games to 1. Go has more possible board positions than there are atoms in the universe."
  },
  {
    id: 30, cat: "AI Tools",
    q: "Which of these is NOT an AI chatbot?",
    a: ["Firefox", "ChatGPT", "Gemini", "Claude"],
    fact: "Firefox is a web browser from Mozilla. ChatGPT, Gemini and Claude are all AI chatbots."
  }
];
