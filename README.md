# Aurora Tasks

Aurora Tasks is an AI-empowered daily planner designed especially for women and girls. It blends vibrant visuals with supportive language and smart guidance so you can balance ambition, wellness, and joy.

## ✨ Features

- **Radiant dashboard** with wellness-inspired cards, completion stats, and category highlights
- **Flexible task builder** that celebrates intentions, energy levels, and gentle deadlines
- **AI mentor** (powered by OpenAI) that offers optimistic, time-bound suggestions tailored to your focus
- **Quick-add rituals** for instant inspiration that honors self-care, confidence, and connection
- **Glow tracker** to visualize where your attention is flourishing across life areas
- **Local-first storage** keeps your to-dos safe in the browser without sign-in

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to enjoy the planner.

## 🧠 AI Mentor Configuration

Set an `OPENAI_API_KEY` environment variable for real-time mentor insights. Without the key, Aurora gracefully falls back to curated suggestions.

Example (macOS/Linux):

```bash
export OPENAI_API_KEY=sk-your-key
```

## 🛠 Useful Scripts

- `npm run dev` – start the development server
- `npm run lint` – run ESLint with Next.js rules
- `npm run build` – create a production build
- `npm start` – serve the production build locally

## 🌸 Design Principles

- Champion every season of womanhood with affirming copy and color therapy
- Keep flows playful and low-pressure so goals feel like celebrations
- Offer AI support that feels like a big-sister mentor rather than a taskmaster

## 📦 Deployment

The app is optimized for Vercel. After building locally (`npm run build`), deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-681d80af
```

Wait a few seconds and verify:

```bash
curl https://agentic-681d80af.vercel.app
```

Enjoy glowing forward momentum! 💗
