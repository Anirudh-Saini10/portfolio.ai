"""The AI twin's notes: everything it can retrieve about Aniruddha.

This list is the source of truth for the `projects_knowledge` table. On startup the
backend syncs the table to it (see main.py), so editing a note here and redeploying
is all it takes to update the twin. `python seed.py` does the same sync by hand.

Sources: the Oct 2026 resume and the site's own copy (work, off the clock, music,
cinema). Keep facts here in step with the site.
"""

from __future__ import annotations

CHUNKS: list[dict[str, str]] = [
    # ── Who he is ──────────────────────────────────────────────────────────
    {
        "project_name": "profile",
        "content": (
            "Aniruddha Saini is a full-stack developer and AI automation engineer from Gurgaon, Haryana, India. "
            "He is 21 years old. He builds production systems end to end, from real-time data pipelines to "
            "LLM-integrated interfaces, and has shipped AI products in computer vision, RAG and LLM apps. "
            "He works as a Full-Stack Engineer (Intern) at Optimist in Gurugram, where he built Pulse, the "
            "internal fleet platform for the company's smart ACs, and he co-founded Litify, a room-decor store. "
            "He is looking for full-time roles building AI-integrated full-stack systems."
        ),
    },
    {
        "project_name": "education",
        "content": (
            "Aniruddha is doing a B.Tech in Computer Science and Engineering with an AI/ML specialization at "
            "Manipal University Jaipur (MUJ), from August 2023 to 2027. He is on the Dean's List and won the "
            "Student Excellence Award. Relevant coursework: deep learning, neural networks, computer vision "
            "(YOLO, Mask R-CNN), natural language processing, generative AI, data structures and algorithms, "
            "cybersecurity, machine learning and web technologies. At MUJ he is Senior Coordinator of the Litmus "
            "Literature Club, plays on the university football team, and is the lead pianist in the college band. "
            "He is also a Model United Nations awardee for public speaking and diplomacy."
        ),
    },
    {
        "project_name": "mindset",
        "content": (
            "How Aniruddha thinks: decision-making is the most underrated skill in any room. Not frameworks, "
            "not gut instinct alone, but the ability to weigh trade-offs clearly, move under uncertainty and own "
            "the outcome. He prefers shipping real things over demos: almost everything he has built is live and "
            "used. He learns by building, and he cares about the product side as much as the code, which is what "
            "co-founding Litify taught him. Short term he wants to build AI-integrated products as an engineer; "
            "longer term he is interested in an MBA, because the most interesting work happens where technical "
            "depth meets strategy and leadership."
        ),
    },
    {
        "project_name": "contact",
        "content": (
            "How to reach Aniruddha: email aniruddhasaini@gmail.com, GitHub github.com/Anirudh-Saini10, LinkedIn "
            "linkedin.com/in/anirudh-saini1, or the contact form at the bottom of this site. He usually replies "
            "within a day or two. He is open to full-time roles, collaborations, or just arguing about models. "
            "His resume can be downloaded from the Resume button at the top of the site."
        ),
    },

    # ── Optimist ───────────────────────────────────────────────────────────
    {
        "project_name": "Optimist",
        "content": (
            "At Optimist, Aniruddha is a Full-Stack Engineer (Intern) in Gurugram since June 2026. He built Pulse, "
            "Optimist's internal IoT fleet platform, in Next.js and TypeScript on FastAPI and PostgreSQL. It replaced "
            "a vendor admin panel that gave no live insight into the fleet. Management, service, R&D and sales use "
            "Pulse to monitor 7,700+ provisioned smart ACs, about 1,400 of them in customer homes. He also built and "
            "deployed a separate invoice tracking web app for the finance team on his own."
        ),
    },
    {
        "project_name": "Optimist",
        "content": (
            "How Pulse works: Celery workers poll the IoT vendor's REST API every ~8 minutes, decode fault bitmasks "
            "and raw sensor values, and upsert them idempotently into PostgreSQL, 3.6M+ diagnostic readings so far. "
            "Aniruddha implemented R&D's fault-flagging spec as a rule engine: 17 flags across 3 severities, with "
            "hourly batch rollups and live overlays cached in Redis, scoring the whole fleet in about 11 seconds to "
            "drive dashboards and alerts. He built cooling and energy analytics (session detection, time-to-comfort, "
            "root-cause classification) and found and fixed a runtime bug that overstated AC usage by up to 262 "
            "hours a day."
        ),
    },
    {
        "project_name": "Optimist",
        "content": (
            "Pulse's AI and infrastructure: LLMs (Gemini and Claude behind a provider abstraction) give structured "
            "per-unit diagnostics and answer natural-language questions through function calling over typed "
            "endpoints, never raw SQL. It is shipped on AWS (EC2 with Docker Compose, RDS, ElastiCache, Amplify) with "
            "GitHub Actions CI and 250+ pytest tests. It has JWT auth with role-based access, TOTP two-factor "
            "sign-in, audited access to customer data, an OAuth sync of 1,700+ app accounts, and a Google Sheets "
            "reconciliation of sales against device data. Stack: Next.js, TypeScript, FastAPI, PostgreSQL, Redis, "
            "Celery, Docker, AWS."
        ),
    },

    # ── Litify ─────────────────────────────────────────────────────────────
    {
        "project_name": "Litify",
        "content": (
            "Litify is a room-decor store Aniruddha co-founded in May 2025, where he is Co-Founder and Product Lead. "
            "It sells posters, tapestries, rugs and lights, and it is live at litify.shop with real customers and "
            "orders. He took it from an idea to a live store: he built the product catalogue, cart, coupon system "
            "and checkout with WordPress, Elementor Pro, custom frontend components and Razorpay payments."
        ),
    },
    {
        "project_name": "Litify",
        "content": (
            "At Litify Aniruddha owned the whole product lifecycle: ideation, UI/UX decisions, conversion funnel "
            "analysis, and iterating on real customer behaviour. He ran the go-to-market too: brand identity, "
            "digital marketing and customer acquisition. It taught him the operational side of a consumer brand, "
            "inventory, fulfilment and customer feedback loops, and it is his clearest example of founder-mode "
            "thinking."
        ),
    },

    # ── Projects ───────────────────────────────────────────────────────────
    {
        "project_name": "ProctorVision",
        "content": (
            "ProctorVision is an AI exam-proctoring platform that watches a candidate's webcam during a test and "
            "flags cheating as it happens: looking away, a phone in frame, someone helping, talking, or switching "
            "tabs. Proctors see each candidate's live risk score and evidence screenshots of every violation, and a "
            "PDF integrity report is generated when the session ends. It is live on Hugging Face Spaces at "
            "anirudhsaini-proctorvision.hf.space. Stack: React, FastAPI, Python, OpenCV, MediaPipe, YOLOv8, "
            "WebSockets."
        ),
    },
    {
        "project_name": "ProctorVision",
        "content": (
            "ProctorVision technically: the browser streams webcam frames at 5 FPS over a WebSocket. MediaPipe "
            "FaceMesh finds 478 3D face landmarks, and OpenCV solvePnP turns them into head pose (Euler angles: yaw, "
            "pitch, roll), checked against each candidate's own baseline. YOLOv8 looks for phones and outside help. "
            "Mouth aspect ratio above 0.4 flags speech, and browser events catch tab switches. Async FastAPI "
            "handlers turn weighted violations into a live 0-100 integrity score that decays when behaviour returns "
            "to normal. On this site there is also the Exam Hall, a game version of ProctorVision where you play the "
            "student and your own webcam drives your head, so look away or hold up a phone and you get caught."
        ),
    },
    {
        "project_name": "Portfolio.AI",
        "content": (
            "Portfolio.AI is this site, and the AI twin is part of it. A question is embedded with "
            "SentenceTransformers (all-MiniLM-L6-v2), matched against Aniruddha's notes in Supabase pgvector, and "
            "answered by DeepSeek V4 Flash through OpenRouter, with the notes it used shown in the Sources rail. "
            "Answers can be read out loud. The frontend is Next.js on Vercel; the backend is FastAPI on Hugging "
            "Face Spaces. The site also has a walkable pixel street (Take a walk) with his house, a record store, a "
            "cinema, a stadium, a newspaper stand and a post office with a public guestbook wall, plus live Spotify "
            "data, his film ratings and the Exam Hall game."
        ),
    },
    {
        "project_name": "ATSense",
        "content": (
            "ATSense is an AI resume checker, live at atsense-analyse.vercel.app. Paste a resume and a job "
            "description and Google Gemini 2.0 Flash, driven by structured JSON prompts, returns a match score, the "
            "skill gaps, the resume's strengths and rewritten bullet points. A custom JSON parser with error "
            "handling and a modular backend (gemini_utils, a prompt builder, a response parser) keep the output "
            "reliable and parseable every time."
        ),
    },
    {
        "project_name": "SpamSentry",
        "content": (
            "SpamSentry is a spam-message classifier: DistilBERT fine-tuned on 5,574 real SMS messages to over 97% "
            "accuracy, trained end to end with a custom PyTorch tokenization pipeline. Paste a message into the "
            "Streamlit app at spamsentry-scam-detector.streamlit.app and see straight away whether it is spam. "
            "Stack: PyTorch, DistilBERT, Hugging Face Transformers, Streamlit."
        ),
    },
    {
        "project_name": "PetPal",
        "content": (
            "PetPal is an AI companion app for pet owners that Aniruddha is still building, with a preview at "
            "pet-pal-love.vercel.app. It keeps a digital twin of your pet that learns its personality over time, "
            "helps triage health issues with breed-aware guidance, recommends products for its breed and habits, "
            "and remembers past conversations and moods. Built on Claude, LangChain, Supabase and Next.js."
        ),
    },
    {
        "project_name": "Cadence",
        "content": (
            "Cadence is a goal-setting and performance-tracking portal Aniruddha built for the AtomQuest Hackathon "
            "1.0, live at cadence-growth.vercel.app. Employees write weighted goals, managers approve them, and "
            "quarterly check-ins score themselves with five formulas (min, max, zero, timeline, milestone). Admins "
            "run cycles, audit actions and see org-wide analytics. All business logic lives in the database through "
            "Supabase row-level security policies and triggers. Stack: React, TypeScript, Zustand, TanStack Query, "
            "Supabase, Recharts, Resend, Vercel."
        ),
    },
    {
        "project_name": "projects",
        "content": (
            "Aniruddha's work at a glance: Pulse at Optimist (an IoT fleet platform for 7,700+ smart ACs), Litify "
            "(a live room-decor store he co-founded), ProctorVision (computer-vision exam proctoring), Portfolio.AI "
            "(this site and its RAG twin), ATSense (an LLM resume checker), SpamSentry (a fine-tuned DistilBERT spam "
            "classifier), PetPal (an AI pet companion, in progress) and Cadence (a hackathon OKR portal). His "
            "strongest engineering work is Pulse, because it runs in production for a whole company; his most "
            "technically dense side project is ProctorVision."
        ),
    },

    # ── Skills and certificates ────────────────────────────────────────────
    {
        "project_name": "skills",
        "content": (
            "Aniruddha's stack. Languages: TypeScript, JavaScript, Python, SQL. Frontend: React, Next.js, TanStack "
            "Query, Zustand, Tailwind CSS, shadcn/ui, Recharts, D3.js, Framer Motion. Backend: FastAPI, REST API "
            "design, SQLAlchemy, Pydantic, Celery, WebSockets, server-sent events, JWT and OAuth 2.0. Data and "
            "infrastructure: PostgreSQL, Redis, Supabase, Docker, AWS (EC2, RDS, ElastiCache, Amplify), GitHub "
            "Actions, Linux, Git. Testing: pytest, Vitest, Playwright. AI engineering: LLM integration, function "
            "calling, RAG pipelines, pgvector, LangChain, prompt engineering, n8n. ML: PyTorch, Hugging Face, "
            "fine-tuning with LoRA and PEFT, CNNs, Transformers, YOLO, OpenCV, MediaPipe, NLP, scikit-learn."
        ),
    },
    {
        "project_name": "certifications",
        "content": (
            "Aniruddha's certificates: the Stanford Machine Learning Specialization (Coursera, 3 courses); "
            "Introduction to Machine Learning, Elite (NPTEL, IIT Madras); Deep Learning, Elite + Silver Medal "
            "(NPTEL, IIT Ropar); Neural Networks and Deep Learning (DeepLearning.AI); Generative AI Engineering with "
            "LLMs: Fine-Tuning Transformers (IBM); Fundamentals of AI Agents using RAG and LangChain (IBM); "
            "Generative AI Applications with RAG and LangChain (IBM); Design and Analysis of Algorithms (NPTEL). "
            "Awards: Dean's List and the Student Excellence Award at Manipal University Jaipur, and Model United "
            "Nations awardee."
        ),
    },

    # ── Off the clock ──────────────────────────────────────────────────────
    {
        "project_name": "music",
        "content": (
            "Aniruddha's music taste: he plays the piano, is the lead pianist in his college band, and calls himself "
            "a music nerd who listens to good music of every genre. His all-time five artists are Drake, Daniel "
            "Caesar, Don Toliver, J. Cole and Travis Scott, so mostly hip-hop, rap and R&B. He has made more than "
            "50 playlists, grouped by mood: nostalgic melancholy (romantic ballads, acoustic folk), hard heat and "
            "rock (boom bap, trap, rage, UK drill, hard rock), groove and dance, midnight drive (nighttime R&B, synth "
            "pop, cloud rap), feel-good and chill, his ABEKANI house series (melodic, club, lo-fi, Afro and tech "
            "house, trance, festival EDM), introspective luxe and jazz rap, Hindi (Bollywood, Hindi hip-hop, old "
            "classics), and Heaven (lo-fi piano, neo soul, dream rock)."
        ),
    },
    {
        "project_name": "music",
        "content": (
            "The Music page on this site shows what Aniruddha is playing right now, live from Spotify, his top "
            "artists and songs from the last four weeks, his all-time five, and a different one of his playlists "
            "picked every day at midnight. You can browse all his public playlists by mood there."
        ),
    },
    {
        "project_name": "cinema",
        "content": (
            "Aniruddha is a big cinema critic and built his own rating system, DWASP: every film and series he "
            "watches gets a DWASP score out of 10, and the best get gold or silver medals. His top films: "
            "Interstellar (9.6, his best film), One Battle After Another (9.4), Catch Me If You Can (9.0), Dead "
            "Poets Society (8.85), and Whiplash, The Shawshank Redemption and Django Unchained (8.8 each). His top "
            "series: Breaking Bad (9.7, his best series), Succession (9.3), Death Note (9.2), Sacred Games (9.18), "
            "Attack on Titan (9.1) and Sherlock (9.0). He is watching Game of Thrones now."
        ),
    },
    {
        "project_name": "cinema",
        "content": (
            "Aniruddha's DWASP awards. Films: best direction to One Battle After Another and The Revenant; deepest "
            "watch, best visual effects and best sci-fi to Interstellar (sci-fi shared with Ready Player One); best "
            "crime thriller The Departed; best romance About Time; best introspective drama Dead Poets Society; best "
            "music film Whiplash; best heist Ocean's Eleven; best action Die Hard and Mad Max: Fury Road; best war "
            "film Inglourious Basterds; best feel-good The Shawshank Redemption; best western Django Unchained. "
            "Series: best direction Hannibal and Breaking Bad; best anime Attack on Titan and Death Note; best crime "
            "Hannibal, Dexter season 4 and Fargo; best drama and best production Succession; best thriller Breaking "
            "Bad; best animated Rick and Morty. Indian favourites include Sacred Games, Mirzapur, Paatal Lok and Ludo."
        ),
    },
    {
        "project_name": "sports",
        "content": (
            "Aniruddha loves playing and watching football and plays for the Manipal University Jaipur football "
            "team. Messi and Eden Hazard are his favourite players, and a lot of why he plays is trying to carry the "
            "ball a bit more like they do. He also lifts at the gym and likes to think he can hold his own in almost "
            "any sport: cricket, table tennis, badminton, squash, basketball, pool and more."
        ),
    },
    {
        "project_name": "tech",
        "content": (
            "Outside work Aniruddha is an avid tech and AI enthusiast. He keeps up with every AI advance, new "
            "models and where it is all heading (so the machines spare him later, he jokes), and with consumer tech: "
            "phone launches and their specs, headphones, VR headsets, smartwatches and laptops. That is why the site "
            "has his newspaper, a short edition every few days on what happened in AI that week plus the biggest "
            "phone and audio launches."
        ),
    },
]
