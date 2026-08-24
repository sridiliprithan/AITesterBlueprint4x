import type { ChatMessage, ChatOptions, AIProvider } from "@/lib/ai/types";

/**
 * Mock provider — canned structured responses so the whole app runs offline
 * with zero API keys. Real providers plug in behind the same interface.
 */
class MockProvider implements AIProvider {
  readonly name = "mock";

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const text = lastUser?.content ?? "";

    if (options?.json) {
      return this.mockJson(text);
    }
    return this.mockText(text);
  }

  private mockJson(text: string): string {
    const lower = text.toLowerCase();
    const isAnalyze = lower.includes("extract") || lower.includes("job description") || lower.includes("analyze");
    const isMatch = lower.includes("match") || lower.includes("required skills");

    if (isAnalyze) {
      const hasDocker = /docker/i.test(text);
      const hasAws = /aws|cloud/i.test(text);
      const hasPlaywright = /playwright/i.test(text);
      const hasKubernetes = /kubernetes|k8s/i.test(text);
      const hasSelenium = /selenium/i.test(text);
      return JSON.stringify({
        role: "QA Automation Engineer",
        company: "Sample Company",
        experience: "4-7 years",
        location: "Bangalore, India",
        salary: "₹24-32 LPA",
        requiredSkills: [
          ...(hasSelenium ? ["Selenium"] : ["Selenium"]),
          ...(hasPlaywright ? ["Playwright"] : []),
          "API Testing",
          "SQL",
          ...(hasDocker ? ["Docker"] : []),
        ],
        preferredSkills: [
          ...(hasKubernetes ? ["Kubernetes"] : ["Kubernetes"]),
          ...(hasAws ? ["AWS"] : ["AWS"]),
          "JMeter",
        ],
        responsibilities: [
          "Design and maintain automated test suites",
          "Integrate tests into CI/CD pipelines",
          "Collaborate with developers on API testing",
          "Report and track defects with clear documentation",
        ],
        testingTools: ["Selenium", ...(hasPlaywright ? ["Playwright"] : []), "Postman"],
        programmingLanguages: ["Java", "Python"],
        cloudDevOps: [...(hasDocker ? ["Docker"] : []), ...(hasKubernetes ? ["Kubernetes"] : []), ...(hasAws ? ["AWS"] : [])],
      });
    }

    if (isMatch) {
      return JSON.stringify({
        total: 87,
        breakdown: [
          { category: "Testing", score: 94 },
          { category: "Automation", score: 90 },
          { category: "Programming", score: 78 },
          { category: "API", score: 95 },
          { category: "Database", score: 90 },
          { category: "DevOps", score: 52 },
          { category: "Cloud", score: 35 },
        ],
        strong: ["Selenium", "API Testing", "SQL", "Java"],
        partial: ["Docker"],
        missing: ["Kubernetes", "AWS"],
      });
    }

    return JSON.stringify({
      role: "QA Automation Engineer",
      company: "Sample Company",
      experience: "4-7 years",
      location: "Bangalore, India",
      salary: "₹24-32 LPA",
      requiredSkills: ["Selenium", "API Testing", "SQL"],
      preferredSkills: ["Kubernetes", "AWS", "JMeter"],
      responsibilities: ["Design and maintain automated test suites", "Integrate tests into CI/CD pipelines"],
      testingTools: ["Selenium", "Postman"],
      programmingLanguages: ["Java", "Python"],
      cloudDevOps: ["Docker", "AWS"],
    });
  }

  private mockText(text: string): string {
    const lower = text.toLowerCase();
    if (lower.includes("follow-up") || lower.includes("follow up")) {
      return "Here's a follow-up draft you can personalize:\n\n" +
        "Subject: Checking in on my application for QA Automation Engineer\n\n" +
        `Hi [Recruiter name],\n\nI hope you're doing well. I recently applied for the QA Automation Engineer role and wanted to check on the status. I'm very excited about the opportunity and confident my experience with Selenium, API testing, and SQL would be a strong fit. Happy to share more details or complete any next step.\n\nBest regards,\n[Your name]`;
    }
    if (lower.includes("prepare") || lower.includes("interview")) {
      return "Here's a focused interview prep plan:\n\n" +
        "1. **Technical**: Be ready to explain test pyramids, flaky test strategy, and how you'd automate a login flow.\n" +
        "2. **Automation**: Walk through a Selenium/Playwright framework you've built — page objects, waits, reporting.\n" +
        "3. **API**: Practice REST concepts, status codes, and writing a Postman/REST Assured collection.\n" +
        "4. **SQL**: Review joins, aggregations, and writing queries to validate backend data.\n" +
        "5. **Scenarios**: \"Payment deducted but order not created\" — how would you reproduce, isolate, and document it?\n" +
        "6. **Behavioral**: Prepare 3 STAR stories: a critical bug you found, a conflict with a dev, a time you improved a process.\n" +
        "7. **Company**: Research their product, recent releases, and engineering blog posts.";
    }
    return "I'm your QA career coach. I can help you analyze jobs, prepare for interviews, write follow-ups, and plan your skill growth. Try asking: \"Analyze this job description\", \"Prepare me for an SDET interview\", or \"What skill should I learn next?\" (Running in mock mode — add an AI key in Settings for real answers.)";
  }
}

class OpenAICompatibleProvider implements AIProvider {
  readonly name = "openai-compatible";

  constructor(private baseUrl: string, private apiKey: string, private model: string) {}

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        response_format: options?.json ? { type: "json_object" } : undefined,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`AI provider error ${res.status}: ${body.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("AI provider returned an empty response");
    return content;
  }
}

export function createProvider(config: {
  provider: string;
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}): AIProvider {
  if (config.provider === "openai-compatible") {
    const baseUrl = config.baseUrl || "https://api.openai.com/v1";
    const apiKey = config.apiKey || "";
    const model = config.model || "gpt-4o-mini";
    return new OpenAICompatibleProvider(baseUrl, apiKey, model);
  }
  return new MockProvider();
}
