import { NextResponse } from "next/server";
import OpenAI from "openai";

type Suggestion = {
  title: string;
  category: string;
  reason: string;
};

const FALLBACK_SUGGESTIONS: Suggestion[] = [
  {
    title: "Micro-moment of Joy",
    category: "Self-Care",
    reason:
      "Schedule a 10-minute ritual just for you—journal, stretch, or sip tea while listening to a favorite song."
  },
  {
    title: "Compliment Sprint",
    category: "Confidence",
    reason:
      "Send a kind note to a friend or colleague who inspires you. Celebrating others builds your own momentum."
  },
  {
    title: "Stretch Business Dream",
    category: "Career Growth",
    reason:
      "Spend 20 minutes brainstorming one bold move that brings you closer to your dream role or project."
  },
  {
    title: "Financial Check-in",
    category: "Finance",
    reason:
      "Review one money goal—whether it's saving, investing, or treating yourself for a win."
  }
];

function buildPrompt(focus: string, currentTasks: string[]) {
  return `You are Aurora, an encouraging mentor for women and girls.
Create 4 uplifting to-do suggestions tailored to the following focus:
"${focus}"

Current tasks already on the list:
${currentTasks.length ? currentTasks.map((task) => `- ${task}`).join("\n") : "- none"}

Each suggestion must:
- empower women and girls
- be practical and time-bound (under 45 minutes if possible)
- be diverse across wellness, career, relationships, self-love, learning, or finance
- feel optimistic, supportive, and celebratory

Return the response as strict JSON with an array under the key "suggestions".
Each suggestion object must contain "title", "category", and "reason" fields.
`;
}

function safeParse(content: string | null | undefined): Suggestion[] {
  if (!content) {
    return FALLBACK_SUGGESTIONS;
  }

  try {
    const parsed = JSON.parse(content) as { suggestions: Suggestion[] };

    if (!Array.isArray(parsed?.suggestions)) {
      return FALLBACK_SUGGESTIONS;
    }

    return parsed.suggestions.filter(
      (item) => typeof item.title === "string" && typeof item.category === "string"
    );
  } catch (error) {
    console.error("Failed to parse AI mentor response", error);
    return FALLBACK_SUGGESTIONS;
  }
}

export async function POST(request: Request) {
  const { focus, currentTasks } = (await request.json().catch(() => ({}))) as {
    focus?: string;
    currentTasks?: string[];
  };

  const prompt = buildPrompt(focus ?? "A balanced day", currentTasks ?? []);
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      suggestions: FALLBACK_SUGGESTIONS,
      mode: "fallback"
    });
  }

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are Aurora, an empowering productivity mentor helping women and girls celebrate progress and design compassionate routines. Always answer in JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const content = completion.choices?.[0]?.message?.content;
    const suggestions = safeParse(content);

    return NextResponse.json({
      suggestions,
      mode: "openai"
    });
  } catch (error) {
    console.error("AI mentor request failed", error);
    return NextResponse.json(
      {
        suggestions: FALLBACK_SUGGESTIONS,
        mode: "error"
      },
      { status: 200 }
    );
  }
}
