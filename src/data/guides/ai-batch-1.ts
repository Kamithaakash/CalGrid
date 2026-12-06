import { PRICING_LAST_UPDATED_ISO, PRICING_UPDATED_BADGE } from "@/data/pricing-rates";
import type { CalculatorMeta } from "@/data/calculators";

export const AI_BATCH_1_CALCULATORS: readonly CalculatorMeta[] = [
  // 1. Gemini API Pricing Calculator
  {
    slug: "gemini-api-pricing-calculator",
    category: "ai",
    title: "Gemini API Pricing Calculator",
    shortTitle: "Gemini API Pricing",
    metaTitle: "Gemini API Pricing Calculator (2026 Flash & Pro)",
    metaDescription:
      "Estimate monthly Google Gemini 2.5 Flash, Flash-Lite, and Pro API costs with context caching discounts, cache storage fees, and Batch API pricing.",
    summary:
      "Compare Google Gemini 2.5 Flash-Lite, Flash, and Pro monthly API bills with context caching read discounts, hourly cache storage fees, and 50% Batch API savings.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "openai-vs-claude-api-cost",
      "llm-prompt-caching-savings-calculator",
      "vector-database-cost-calculator",
      "ai-voice-agent-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Google Gemini",
        tier: "Gemini 2.5 Flash-Lite",
        rate: "$0.10 in / $0.40 out (per 1M)",
        notes: "Ultra-low latency tier for classification, extraction, and high-volume routing.",
      },
      {
        provider: "Google Gemini",
        tier: "Gemini 2.5 Flash",
        rate: "$0.30 in / $2.50 out (per 1M)",
        notes: "Best price-performance workhorse for production chat, RAG, and agent loops.",
      },
      {
        provider: "Google Gemini",
        tier: "Gemini 2.5 Pro (<=200K)",
        rate: "$1.25 in / $10.00 out (per 1M)",
        notes: "Flagship reasoning and complex code generation; 75% cached input discount.",
      },
      {
        provider: "Google Gemini",
        tier: "Context Cache Storage",
        rate: "$1.00–$4.50 / 1M tok-hr",
        notes: "Billed hourly while explicit cached context stays resident in memory.",
      },
      {
        provider: "Google Gemini",
        tier: "Batch API Mode",
        rate: "50% off token rates",
        notes: "Asynchronous processing with a 24-hour SLA for evals and offline pipelines.",
      },
    ],
    guideSections: [
      {
        heading: "How the Gemini API Pricing Calculation Works",
        paragraphs: [
          "Google prices the Gemini Developer API on a pure pay-as-you-go token model measured per 1,000,000 tokens. Unlike flat-rate SaaS subscriptions, your monthly invoice is driven by four distinct line items: uncached input tokens, cached input read tokens, explicit context cache storage hours, and generated output tokens. Because output tokens cost between 4x and 8x more than input tokens on Gemini models, even small changes in average response length can move your monthly bill dramatically.",
          "Our calculator converts your daily request volume into a standardized 30-day billing month, splits your total input tokens according to your context cache hit rate, applies Google's 75% cached input read discount, adds hourly storage fees for the resident cached context window, and optionally applies the 50% Batch API multiplier across all token charges.",
        ],
        formula:
          "Monthly Cost = ((UncachedIn / 1M) × RateIn + (CachedIn / 1M) × RateCached + (Output / 1M) × RateOut) × BatchMultiplier + (CachedCtx / 1M) × StorageRate × HoursPerDay × 30",
      },
      {
        heading: "Choosing Between Flash-Lite, Flash, and Pro in 2026",
        paragraphs: [
          "Engineering teams building production AI features rarely rely on a single model tier. Gemini 2.5 Flash-Lite ($0.10 per 1M input tokens, $0.40 per 1M output tokens) is engineered for deterministic tasks such as intent routing, sentiment tagging, PII redaction, and structured JSON extraction where sub-second latency and near-zero marginal cost matter most. Running 10 million short classification requests on Flash-Lite often costs less than a single mid-sized cloud database instance.",
          "Gemini 2.5 Flash ($0.30 input / $2.50 output) serves as the default production tier for customer-facing chat, retrieval-augmented generation (RAG), and multi-step tool calling. It delivers strong instruction adherence while keeping unit economics healthy for $20–$49/month SaaS plans. Reserve Gemini 2.5 Pro ($1.25 input / $10.00 output) for high-stakes reasoning, deep codebase synthesis, legal or financial document analysis, and complex architectural planning where accuracy directly justifies the 4x output premium.",
          "When comparing Google's Context Caching against OpenAI or Anthropic, pay close attention to the hourly storage fee ($1.00 per 1M token-hours on Flash and $4.50 per 1M token-hours on Pro). Context caching delivers massive ROI when a large shared document corpus or system prompt is queried hundreds of times per hour, but keeping a huge 100K-token cache alive 24 hours a day for low-traffic internal tools can quietly erase your read savings.",
        ],
      },
      {
        heading: "Real-World Worked Example: 10,000 Daily Requests on a US B2B SaaS",
        paragraphs: [
          "Consider a US-based B2B SaaS copilot handling 10,000 requests per day (300,000 requests per 30-day month) on Gemini 2.5 Flash. Each request averages 2,000 input tokens (a shared product knowledge prompt plus user query) and 500 output tokens. That produces 600 million input tokens and 150 million output tokens per month.",
          "Without caching or batching, the baseline monthly cost is (600 × $0.30) = $180.00 for input plus (150 × $2.50) = $375.00 for output, totaling $555.00 per month ($1.85 per 1,000 requests). Notice that output tokens represent 67.6% of the entire invoice despite being one-quarter of the input volume.",
          "Now suppose the team enables Context Caching with a 40% cache hit rate on an 8,000-token system prefix kept warm for 12 hours per day during US business hours. Uncached input drops to 360M tokens ($108.00), cached input reads cost 240M × $0.075 = $18.00, and cache storage adds (0.008M × $1.00 × 12 × 30) = $2.88. Total monthly spend drops to $503.88—saving $51.12 per month ($613/year) with zero quality loss. Switching offline nightly summarization jobs to the Batch API cuts token costs by another 50%.",
        ],
      },
      {
        heading: "5 Engineering Ways to Optimize Your Gemini API Bill",
        paragraphs: [
          "Before negotiating committed-use discounts or migrating models, audit your prompt architecture with these five proven FinOps levers:",
        ],
        bullets: [
          "Route simple requests to Flash-Lite first: Use a fast classifier or rule-based router so 60%–70% of routine queries never hit Gemini 2.5 Pro.",
          "Cap maxOutputTokens and enforce concise JSON schemas: Because output tokens cost up to 8.3x more than input tokens on Flash, trimming verbose preamble saves more money than shrinking system prompts.",
          "Align cache TTL with US peak business hours: If 90% of your B2B traffic arrives between 8:00 AM and 8:00 PM Eastern Time, avoid paying 24/7 context cache storage fees overnight.",
          "Move non-interactive workloads to Batch API: Document indexing, nightly eval suites, CRM enrichment, and analytics pipelines qualify for an immediate 50% token discount.",
          "Monitor thinking/reasoning token budgets: On reasoning-capable Gemini models, explicitly bound thinking token budgets for straightforward queries so hidden reasoning tokens do not inflate output billing.",
        ],
      },
    ],
    faqs: [
      {
        question: "How does Google Gemini Context Caching billing work?",
        answer:
          "Gemini Context Caching bills two components: cached input read tokens at a 75% discount off standard input rates, plus a storage fee per million cached tokens per hour ($1.00/1M tok-hr on Flash, $4.50/1M tok-hr on Pro) while the cache TTL remains active.",
      },
      {
        question: "Is Gemini 2.5 Flash cheaper than GPT-4o and Claude Sonnet 4?",
        answer:
          "Yes, by a wide margin. At $0.30 per 1M input tokens and $2.50 per 1M output tokens, Gemini 2.5 Flash is roughly 4x to 8x less expensive than flagship models like GPT-4o ($2.50/$10.00) and Claude Sonnet 4 ($3.00/$15.00).",
      },
      {
        question: "When should I use the Gemini Batch API?",
        answer:
          "Use the Gemini Batch API whenever your workload does not require real-time streaming responses—such as nightly data extraction, bulk content classification, synthetic dataset generation, or automated QA evaluations. It cuts both input and output token rates by 50% with a 24-hour completion window.",
      },
      {
        question: "Do system prompts and tool definitions count as input tokens?",
        answer:
          "Yes. Every character in your system instructions, JSON tool schemas, few-shot examples, and retrieved RAG chunks is tokenized and billed as input tokens on every request unless served from Context Caching.",
      },
      {
        question: "How many words equal 1,000 Gemini tokens?",
        answer:
          "In standard English prose, 1,000 tokens equals roughly 750 words (about 4 characters per token). Code, JSON payloads, and URLs typically tokenize less efficiently at roughly 2.5 to 3.5 characters per token.",
      },
    ],
  },

  // 2. OpenAI vs. Claude API Cost Calculator
  {
    slug: "openai-vs-claude-api-cost",
    category: "ai",
    title: "OpenAI vs. Claude API Cost Calculator",
    shortTitle: "OpenAI vs. Claude Cost",
    metaTitle: "OpenAI vs. Claude API Cost Calculator (2026 Rates)",
    metaDescription:
      "Compare monthly OpenAI (GPT-4o, GPT-4.1, GPT-4o mini) vs. Anthropic Claude (Haiku, Sonnet 4, Opus 4) API costs with prompt caching and token breakdowns.",
    summary:
      "Run side-by-side monthly and annual cost projections for OpenAI GPT models versus Anthropic Claude models using identical request volumes and prompt cache hit rates.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "gemini-api-pricing-calculator",
      "llm-prompt-caching-savings-calculator",
      "ai-voice-agent-cost-calculator",
      "vector-database-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "OpenAI",
        tier: "GPT-4o mini",
        rate: "$0.15 in / $0.60 out (per 1M)",
        notes: "50% automatic cached input discount ($0.075/1M); strong budget baseline.",
      },
      {
        provider: "OpenAI",
        tier: "GPT-4.1",
        rate: "$2.00 in / $8.00 out (per 1M)",
        notes: "75% cached input discount ($0.50/1M); optimized for coding and long context.",
      },
      {
        provider: "OpenAI",
        tier: "GPT-4o",
        rate: "$2.50 in / $10.00 out (per 1M)",
        notes: "50% cached input discount ($1.25/1M); multimodal general-purpose flagship.",
      },
      {
        provider: "Anthropic",
        tier: "Claude 3.5 Haiku",
        rate: "$0.80 in / $4.00 out (per 1M)",
        notes: "90% cached input read discount ($0.08/1M); fast structured generation.",
      },
      {
        provider: "Anthropic",
        tier: "Claude Sonnet 4",
        rate: "$3.00 in / $15.00 out (per 1M)",
        notes: "90% cached input read discount ($0.30/1M); industry favorite for coding agents.",
      },
      {
        provider: "Anthropic",
        tier: "Claude Opus 4",
        rate: "$15.00 in / $75.00 out (per 1M)",
        notes: "90% cached input read discount ($1.50/1M); frontier reasoning tier.",
      },
    ],
    guideSections: [
      {
        heading: "How the OpenAI vs. Claude Cost Comparison Works",
        paragraphs: [
          "Comparing OpenAI and Anthropic purely on headline input token prices often leads engineering teams to the wrong budget forecast. Two structural pricing differences dictate real-world monthly spend: the output-to-input price ratio and each provider's prompt caching discount curve. OpenAI's flagship models generally carry lower baseline output token prices ($8.00/1M on GPT-4.1 and $10.00/1M on GPT-4o versus $15.00/1M on Claude Sonnet 4), while Anthropic offers an aggressive 90% discount on cached input reads.",
          "This calculator normalizes both providers across the exact same 30-day request volume, average input token payload, average completion length, and prompt cache hit ratio. It also displays a live Gemini 2.5 Flash reference benchmark so you can immediately see how a high-throughput Google model compares against your OpenAI and Claude finalists.",
        ],
        formula:
          "Provider Monthly Cost = (MonthlyIn × (1 - HitRate) / 1M × RateIn) + (MonthlyIn × HitRate / 1M × RateCached) + (MonthlyOut / 1M × RateOut)",
      },
      {
        heading: "Where OpenAI Wins vs. Where Claude Wins on Unit Economics",
        paragraphs: [
          "For output-heavy workloads—such as long-form content drafting, automated report generation, or multi-file code synthesis where completions regularly exceed 1,000 tokens—OpenAI's GPT-4.1 ($8.00/1M output) and GPT-4o mini ($0.60/1M output) typically hold a 35% to 75% cost advantage over comparable Claude tiers. At high completion volumes, output pricing dominates the invoice regardless of input caching.",
          "Conversely, for input-heavy enterprise workflows with large static system prompts, long policy manuals, or 20K-token tool definitions reused across hundreds of requests per hour, Anthropic's 90% cached read discount ($0.30/1M on Claude Sonnet 4 vs. $1.25/1M on GPT-4o) closes the input cost gap dramatically. In RAG pipelines with short 150-token answers and 90% cache hit rates, Claude Sonnet 4 can rival or beat uncached GPT-4o bills while delivering superior coding and analytical quality.",
          "For startups watching gross margins closely, a hybrid model router is almost always the optimal production architecture: use GPT-4o mini or Gemini Flash for classification, summarization, and first-pass triage, and escalate only the 15%–25% of complex user turns to GPT-4.1 or Claude Sonnet 4.",
        ],
      },
      {
        heading: "Real-World Worked Example: 15,000 Daily Coding Assistant Requests",
        paragraphs: [
          "Suppose a US developer-tools startup runs 15,000 API requests per day (450,000 requests per month) averaging 1,800 input tokens and 500 output tokens with a 30% prompt cache hit rate. Monthly token volume totals 810M input tokens (567M uncached, 243M cached) and 225M output tokens.",
          "On OpenAI GPT-4.1 ($2.00 in / $0.50 cached / $8.00 out), uncached input costs $1,134.00, cached input costs $121.50, and output costs $1,800.00—bringing the monthly total to $3,055.50 ($6.79 per 1,000 requests).",
          "On Anthropic Claude Sonnet 4 ($3.00 in / $0.30 cached / $15.00 out), uncached input costs $1,701.00, cached input costs $72.90, and output costs $3,375.00—bringing the monthly total to $5,148.90 ($11.44 per 1,000 requests). In this scenario, GPT-4.1 saves $2,093.40 per month ($25,121/year), or 40.7% less than Sonnet 4. However, if the team raises prompt caching to 85% and routes half of all turns to Haiku, the Claude blend narrows the gap significantly.",
        ],
      },
      {
        heading: "5 Ways to Cut OpenAI & Claude Bills Without Losing Quality",
        paragraphs: [
          "Apply these five practical techniques to keep LLM COGS under 15% of SaaS revenue:",
        ],
        bullets: [
          "Keep static prefixes deterministic: Place system prompts, tool schemas, and reference docs at the very top of your messages array with zero dynamic timestamps so prompt caches stay warm.",
          "A/B test GPT-4o mini and Claude 3.5 Haiku on eval sets: Many production tasks assumed to require flagship models achieve 95%+ parity on budget tiers after minor prompt tuning.",
          "Use structured JSON outputs instead of conversational prose: Eliminating markdown fluff and polite filler routinely trims output tokens by 25%–40%.",
          "Truncate or summarize conversation history: Passing raw 20-turn chat histories multiplies input costs quadratically; summarize older turns every 6–8 messages.",
          "Use Batch APIs for offline pipelines: Both OpenAI and Anthropic offer 50% batch discounts for asynchronous processing jobs.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is OpenAI GPT-4.1 cheaper than Claude Sonnet 4?",
        answer:
          "Yes, for most standard workloads. GPT-4.1 costs $2.00 per 1M input tokens and $8.00 per 1M output tokens compared to Claude Sonnet 4 at $3.00 input and $15.00 output. However, Anthropic's 90% prompt caching discount narrows the gap on input-heavy workloads.",
      },
      {
        question: "Do OpenAI and Claude tokenize text identically?",
        answer:
          "No. OpenAI (tiktoken / o200k_base) and Anthropic use different BPE vocabularies. On average English text, token counts stay within roughly 5%–10% of each other, though code and non-English languages can vary slightly more.",
      },
      {
        question: "Does OpenAI charge extra for prompt cache writes?",
        answer:
          "No. OpenAI's automatic prompt caching applies discounts transparently on eligible prefixes of 1,024+ tokens with no extra write surcharge. Anthropic charges a 1.25x rate on initial 5-minute cache writes in exchange for a deeper 90% read discount.",
      },
      {
        question: "When is Claude Opus 4 worth the higher API cost?",
        answer:
          "At $15 input / $75 output per 1M tokens, Claude Opus 4 is best reserved for low-volume, high-value workflows—such as complex multi-repository architecture audits, financial modeling, or edge-case escalation—rather than high-frequency consumer chat.",
      },
      {
        question: "How much should an AI SaaS spend on LLM APIs per user?",
        answer:
          "Healthy US B2B AI SaaS companies target 70%–85% gross margins, meaning combined LLM API, vector database, and hosting COGS should generally stay below 15%–25% of subscription revenue per active seat.",
      },
    ],
  },

  // 3. AI Voice Agent Cost Per Minute Calculator
  {
    slug: "ai-voice-agent-cost-calculator",
    category: "ai",
    title: "AI Voice Agent Cost Per Minute Calculator",
    shortTitle: "AI Voice Agent Cost",
    metaTitle: "AI Voice Agent Cost Per Minute Calculator (2026)",
    metaDescription:
      "Calculate all-in AI voice agent cost per minute across orchestration (Vapi, Bland, LiveKit), STT (Deepgram), LLM, TTS (ElevenLabs), and Twilio telephony.",
    summary:
      "Estimate true all-in per-minute and monthly costs for production AI phone agents across orchestration, Speech-to-Text, LLM inference, Text-to-Speech, and US telephony.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "openai-vs-claude-api-cost",
      "gemini-api-pricing-calculator",
      "llm-prompt-caching-savings-calculator",
      "vector-database-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Orchestration",
        tier: "LiveKit OSS / Vapi / Bland",
        rate: "$0.005–$0.09 / min",
        notes: "Managed platforms charge a platform fee on top of underlying model/carrier APIs.",
      },
      {
        provider: "Speech-to-Text (STT)",
        tier: "Deepgram Nova-2 / AssemblyAI",
        rate: "$0.0043–$0.006 / min",
        notes: "Streaming transcription is usually the lowest-cost layer in a voice pipeline.",
      },
      {
        provider: "LLM Inference",
        tier: "Gemini Flash / GPT-4o mini / GPT-4o",
        rate: "$0.002–$0.032 / min",
        notes: "Assumes ~1,200 combined tokens per minute of conversational turn-taking.",
      },
      {
        provider: "Text-to-Speech (TTS)",
        tier: "Deepgram Aura / OpenAI / ElevenLabs",
        rate: "$0.015–$0.045 / min",
        notes: "Often the #1 variable cost driver; premium neural voices cost 3x standard TTS.",
      },
      {
        provider: "Telephony / SIP",
        tier: "Telnyx SIP / Twilio US / WebRTC",
        rate: "$0.00–$0.014 / min",
        notes: "US domestic PSTN minutes; browser WebRTC avoids carrier per-minute fees.",
      },
    ],
    guideSections: [
      {
        heading: "How AI Voice Agent Per-Minute Pricing Works",
        paragraphs: [
          "Founders building AI receptionists, outbound SDR dialers, or automated customer support lines frequently underestimate their true per-minute cost because voice platforms advertise only their own platform fee (for example, $0.05/minute). In reality, a modular voice agent stitches together five separately metered services running concurrently on every connected phone call: orchestration, Speech-to-Text (STT), LLM reasoning, Text-to-Speech (TTS), and PSTN telephony.",
          "Our calculator sums the exact per-minute rate of all five pipeline layers, multiplies by your total monthly call minutes, and compares your modular stack side-by-side against OpenAI's native speech-to-speech Realtime APIs (Mini and Full) plus carrier telephony.",
        ],
        formula:
          "All-In Cost/Min = Rate(Orchestration) + Rate(STT) + Rate(LLM) + Rate(TTS) + Rate(Telephony); Monthly Total = MonthlyCalls × AvgMinutes × All-In Cost/Min",
      },
      {
        heading: "Modular Pipeline vs. Native Speech-to-Speech (Realtime API)",
        paragraphs: [
          "Today's voice engineering teams face a clear architectural choice: a modular STT + LLM + TTS pipeline or a unified speech-to-speech model like OpenAI Realtime. Modular stacks using Deepgram Nova-2, GPT-4o mini or Gemini 2.5 Flash, and Deepgram Aura or ElevenLabs remain the most cost-effective and controllable option for production B2B workflows. A lean self-hosted LiveKit + Deepgram + Gemini Flash + Telnyx stack can run as low as $0.033 per minute—under $2.00 per hour of live phone conversation.",
          "Managed orchestration platforms like Vapi ($0.05/min) and Bland AI ($0.09/min) accelerate time-to-market by handling endpointing, barge-in interruption detection, call recording, and webhook retries out of the box, bringing typical all-in costs to $0.11–$0.16 per minute. Native speech-to-speech models deliver ultra-natural prosody and lower emotional latency, with OpenAI Realtime Mini (~$0.06/min + carrier) offering a compelling middle ground, while full Realtime (~$0.24/min + carrier) is best reserved for high-ticket sales or concierge calls.",
        ],
      },
      {
        heading: "Real-World Worked Example: 2,500 Monthly Appointment Calls",
        paragraphs: [
          "Imagine a US dental and medical clinic SaaS handling 2,500 inbound scheduling calls per month averaging 4 minutes each (10,000 total minutes per month). The team launches quickly using Vapi ($0.050/min), Deepgram Nova-2 ($0.0043/min), GPT-4o mini ($0.003/min), ElevenLabs Flash ($0.045/min), and Twilio US Voice ($0.014/min).",
          "Adding all five layers yields $0.1163 per minute, or $0.4652 per 4-minute call. Across 10,000 monthly minutes, the total infrastructure bill is $1,163.00 per month ($13,956/year). Notice where the money goes: Vapi orchestration (43%) and ElevenLabs TTS (38.7%) together account for over 81% of total spend, while STT and the LLM combined represent less than 7%.",
          "Once call volume grows past 50,000 minutes/month, migrating orchestration to self-hosted LiveKit ($0.005/min), switching telephony to Telnyx SIP ($0.007/min), and testing Deepgram Aura ($0.015/min) drops the exact same workload from $0.1163/min to $0.0343/min—cutting the monthly bill by over 70%.",
        ],
      },
      {
        heading: "5 Ways to Lower AI Voice Agent Infrastructure Costs",
        paragraphs: [
          "Voice margins improve dramatically once you target the two largest cost layers—orchestration and TTS:",
        ],
        bullets: [
          "Right-size your TTS provider: Reserve ElevenLabs for hero greetings or high-value outbound sales, and benchmark Deepgram Aura or OpenAI TTS for routine support calls.",
          "Eliminate silent dead-air billing: Configure aggressive voicemail detection (AMD) and max-silence timeouts (15–20 seconds) so abandoned calls do not burn minutes.",
          "Use Telnyx or BYO SIP trunking at scale: Switching from standard Twilio retail rates ($0.014/min) to wholesale SIP trunking ($0.007/min) cuts carrier spend in half.",
          "Keep prompts concise to shrink LLM latency and tokens: Short system prompts and strict turn-level responses reduce both token spend and perceived pause latency.",
          "Graduate from managed orchestration to LiveKit OSS above 50K min/month: At high volume, saving $0.045/min easily pays for dedicated DevOps and WebRTC hosting.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the average all-in cost per minute for an AI voice agent?",
        answer:
          "Most production AI voice agents cost between $0.04 and $0.16 per minute all-in. Lean self-hosted LiveKit + Deepgram stacks run around $0.035–$0.05/min, while managed Vapi + ElevenLabs + Twilio stacks typically land between $0.11 and $0.15/min.",
      },
      {
        question: "Which layer is the most expensive part of an AI phone agent?",
        answer:
          "Managed orchestration ($0.05–$0.09/min) and premium Text-to-Speech voices like ElevenLabs ($0.045/min) usually make up 70%–85% of the total bill. Speech-to-Text (Deepgram) and fast LLMs (GPT-4o mini / Gemini Flash) are typically under $0.01/min combined.",
      },
      {
        question: "How does AI voice agent cost compare to a US human call center?",
        answer:
          "A US-based call center agent typically costs $0.60 to $1.25 per active talk minute when factoring wages, benefits, and idle time. At $0.05 to $0.15 per minute, AI voice agents reduce direct telephony labor costs by 80%–90% while operating 24/7.",
      },
      {
        question: "Do I pay telephony fees for browser-based AI voice widgets?",
        answer:
          "No. If users speak to your AI agent inside a web browser or mobile app over WebRTC, you avoid PSTN carrier fees ($0.007–$0.014/min) completely and pay only for media relay, STT, LLM, and TTS.",
      },
      {
        question: "Why does the LLM cost per minute vary so much?",
        answer:
          "Voice calls accumulate conversation history on every turn. A 15-minute support call with long RAG context and GPT-4o can consume 10x more tokens per minute than a 2-minute scheduling call running on Gemini 2.5 Flash or GPT-4o mini.",
      },
    ],
  },

  // 4. RAG & Vector Database Cost Calculator
  {
    slug: "vector-database-cost-calculator",
    category: "ai",
    title: "RAG & Vector Database Cost Calculator",
    shortTitle: "Vector Database Cost",
    metaTitle: "RAG & Vector Database Cost Calculator (2026)",
    metaDescription:
      "Compare Pinecone Serverless, Qdrant Cloud, Weaviate, and Neon pgvector monthly storage, RAM, and query costs for production RAG pipelines.",
    summary:
      "Estimate raw embedding storage, HNSW RAM footprint, and monthly bills across Pinecone Serverless, Qdrant Cloud, Weaviate Serverless, and Neon Postgres (pgvector).",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "gemini-api-pricing-calculator",
      "openai-vs-claude-api-cost",
      "llm-prompt-caching-savings-calculator",
      "ai-voice-agent-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Pinecone Serverless",
        tier: "Pay-per-use (us-east-1)",
        rate: "$0.33/GB + $8.25/1M RU",
        notes: "Zero idle compute cost; scales smoothly for spiky or multi-tenant SaaS RAG.",
      },
      {
        provider: "Qdrant Cloud",
        tier: "Managed Cluster",
        rate: "~$6.50/GB RAM + $0.42/GB disk",
        notes: "Predictable flat-rate cluster pricing; excels at high-QPS filtered search.",
      },
      {
        provider: "Weaviate Serverless",
        tier: "Dimension-billed Cloud",
        rate: "$0.095 / 1M vector-dims ($25 min)",
        notes: "Simple pricing based on stored vector count × dimensions with built-in hybrid search.",
      },
      {
        provider: "Neon Postgres (pgvector)",
        tier: "Serverless Postgres",
        rate: "$0.35/GB + $0.16/CU-hr ($19 min)",
        notes: "Unifies relational metadata and vector search in one ACID database.",
      },
    ],
    guideSections: [
      {
        heading: "How Vector Storage & RAG Database Costs Are Calculated",
        paragraphs: [
          "Every RAG pipeline starts by converting document chunks into high-dimensional floating-point embeddings. A single uncompressed float32 vector consumes 4 bytes per dimension—so one 1,536-dimension OpenAI embedding occupies 6,144 bytes (6 KB) before metadata. Add 512 bytes of JSON metadata (tenant ID, document URL, timestamps), and 1 million vectors require roughly 6.20 GB of raw storage.",
          "In-memory HNSW (Hierarchical Navigable Small World) graph indexes add roughly 1.5x overhead on top of raw vector storage, meaning 1 million float32 vectors need ~9.3 GB of memory for low-latency retrieval. Because each vendor bills a different primary resource—Pinecone bills Read/Write Units, Qdrant bills cluster RAM, Weaviate bills stored vector dimensions, and Neon bills Postgres storage plus active compute units (CU-hours)—the cheapest database depends heavily on your ratio of stored vectors to monthly queries.",
        ],
        formula:
          "Raw Storage (GB) = (VectorCount × (Dimensions × 4 + MetadataBytes)) / 1,073,741,824; Est. HNSW Memory (GB) = Raw Storage × 1.5",
      },
      {
        heading: "Comparing Pinecone, Qdrant, Weaviate, and Neon pgvector",
        paragraphs: [
          "Pinecone Serverless shines when you store millions of vectors with moderate or spiky query traffic. Because there is no $25/month minimum cluster fee and storage is only $0.33/GB, early-stage and bursty RAG apps often pay under $25/month. However, at very high query volumes (tens of millions of monthly searches over large indexes), Read Unit charges scale linearly and can surpass fixed-RAM clusters.",
          "Qdrant Cloud and Weaviate Serverless become highly attractive as query-per-second (QPS) throughput rises. Once your cluster RAM is provisioned on Qdrant, serving 2 million or 20 million queries costs virtually the same—making unit cost per 100K queries plunge at scale. Neon Postgres with pgvector (and pgvectorscale/HNSW) is frequently the smartest operational choice under 5 million vectors because it eliminates dual-write synchronization bugs between your primary application database and a separate vector store.",
        ],
      },
      {
        heading: "Real-World Worked Example: 1 Million Vectors & 2M Monthly Queries",
        paragraphs: [
          "Consider a multi-tenant B2B knowledge-base SaaS storing 1,000,000 chunks using 1,536-dimension embeddings with 512 bytes of metadata per chunk, handling 2,000,000 similarity searches and 250,000 upserts per month.",
          "Raw vector + metadata storage equals (1,000,000 × (1,536 × 4 + 512)) / 1,073,741,824 = 6.20 GB, with ~9.30 GB of HNSW memory overhead. On Pinecone Serverless, storage is ~$2.05/month and ~4 RUs per query across 2M queries plus 250K upserts totals roughly $66.50/month (~$68.55 all-in). On Qdrant Cloud, 9.3 GB of RAM plus disk lands around $63.05/month with headroom for much higher QPS. On Neon pgvector, 9.3 GB indexed storage plus ~207 active CU-hours lands around $36.38/month, while Weaviate Serverless bills 1,536M vector-dimensions × $0.095 = $145.92/month.",
        ],
      },
      {
        heading: "5 Ways to Slash RAG & Vector Database Spend by 60%+",
        paragraphs: [
          "Before upgrading to larger RAM clusters, apply these five indexing optimizations:",
        ],
        bullets: [
          "Enable scalar (int8) or binary quantization: Converting float32 vectors to int8 cuts RAM footprint by 4x (and binary by 32x) with minimal recall loss when paired with re-ranking.",
          "Reduce embedding dimensions with Matryoshka models: Truncating OpenAI text-embedding-3-large or Gemini embeddings from 3,072 down to 768 or 1,024 dimensions cuts storage and memory bills by 66%–75%.",
          "Trim bloated metadata payloads: Store only filterable IDs (tenant_id, doc_id, date) in the vector store and fetch full chunk text from Postgres or object storage.",
          "Use namespace partitioning for multi-tenant SaaS: Isolating tenants into namespaces shrinks search scope and cuts Pinecone Read Units per query.",
          "Cache repeated semantic queries in Redis or Cloudflare KV: In customer support RAG, the top 15% of questions often account for 50% of all vector lookups.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much RAM do 1 million 1536-dimension vectors require?",
        answer:
          "Uncompressed float32 vectors at 1,536 dimensions take ~5.72 GB raw (6.20 GB with 512B metadata). With HNSW graph index overhead (~1.5x), budget roughly 9 GB to 10 GB of RAM unless you enable scalar quantization or disk-backed indexing.",
      },
      {
        question: "When should I use pgvector instead of Pinecone or Qdrant?",
        answer:
          "Use Neon or Supabase pgvector when you have fewer than 5 million vectors and need transactional consistency with relational tables (such as row-level security, permissions, and SQL joins). Move to a dedicated vector database like Pinecone or Qdrant when scale exceeds 10M+ vectors or requires sub-20ms high-QPS filtering.",
      },
      {
        question: "Does vector dimension size directly affect monthly cost?",
        answer:
          "Yes. Doubling dimensions from 768 to 1,536 doubles raw float32 vector storage and nearly doubles HNSW RAM consumption, directly increasing bills on Qdrant, Weaviate, and Postgres.",
      },
      {
        question: "What are Pinecone Read Units (RUs) and Write Units (WUs)?",
        answer:
          "Read Units measure the compute and data scanned during a Pinecone Serverless query, scaling with index/namespace size and top-k parameters. Write Units measure the cost of upserting, updating, or deleting vectors.",
      },
      {
        question: "Does this calculator include embedding API generation costs?",
        answer:
          "This calculator focuses on recurring monthly vector database hosting and query costs. One-time embedding generation (for example, OpenAI text-embedding-3-small at $0.02 per 1M tokens) is usually negligible—embedding 1 million 300-token chunks costs only ~$6.00 once.",
      },
    ],
  },

  // 5. LLM Prompt Caching Savings Calculator
  {
    slug: "llm-prompt-caching-savings-calculator",
    category: "ai",
    title: "LLM Prompt Caching Savings Calculator",
    shortTitle: "Prompt Caching ROI",
    metaTitle: "LLM Prompt Caching Savings & Break-Even Calculator",
    metaDescription:
      "Calculate exact monthly LLM prompt caching ROI, write surcharges, TTL storage fees, and break-even requests/hour for Claude, OpenAI, and Gemini.",
    summary:
      "Calculate exact monthly dollar savings, percentage bill reduction, and break-even hourly traffic thresholds when caching large system prompts across Claude, OpenAI, and Gemini.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "openai-vs-claude-api-cost",
      "gemini-api-pricing-calculator",
      "vector-database-cost-calculator",
      "ai-voice-agent-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Anthropic Claude",
        tier: "5-Min Ephemeral Cache",
        rate: "1.25x write / 0.10x read (90% off)",
        notes: "No hourly storage fee; breaks even after just 1–2 cache hits per write.",
      },
      {
        provider: "Google Gemini",
        tier: "Explicit Context Caching",
        rate: "1.0x write / 0.25x read + $1–$4.50/1M hr",
        notes: "Best for large 32K–200K token prefixes queried steadily during active hours.",
      },
      {
        provider: "OpenAI GPT-4.1",
        tier: "Automatic Prompt Cache",
        rate: "1.0x write / 0.25x read (75% off)",
        notes: "Zero write surcharge and zero storage fee; triggers automatically at >=1,024 tokens.",
      },
      {
        provider: "OpenAI GPT-4o",
        tier: "Automatic Prompt Cache",
        rate: "1.0x write / 0.50x read (50% off)",
        notes: "Automatic 50% savings on matching prompt prefixes of 1,024+ tokens.",
      },
    ],
    guideSections: [
      {
        heading: "How Prompt Caching ROI & Break-Even Math Works",
        paragraphs: [
          "Prompt caching lets LLM providers store the pre-computed KV attention state of a repeated prompt prefix—such as a 12,000-token system prompt, OpenAPI tool catalog, or shared company handbook—so subsequent requests skip redundant prefill computation. Instead of paying 100% of the input token price on every call, cache hits pay just 10% (Anthropic) to 25%–50% (Gemini and OpenAI).",
          "However, caching is not always free. Anthropic charges a 25% write surcharge (1.25x base input rate) whenever a 5-minute cache entry is created or refreshed, while Google Gemini charges an hourly storage fee ($1.00 to $4.50 per 1M token-hours) while an explicit cache stays resident. Our calculator models both the recurring read savings and the cache overhead so you can see your exact break-even traffic threshold in requests per hour.",
        ],
        formula:
          "Break-Even Req/Hr = Hourly Cache Overhead / (HitRate × (PrefixTokens / 1M) × (RateIn - RateCached))",
      },
      {
        heading: "Why Cache Architecture Differs Across Claude, Gemini, and OpenAI",
        paragraphs: [
          "Anthropic's prompt caching uses explicit cache breakpoints (cache_control) with a 5-minute rolling TTL that refreshes on every hit. Because there is no per-hour storage fee and the read discount is 90%, even modest traffic breaks even almost immediately—requiring only one or two cache hits per cache write. This makes Claude caching extraordinarily effective for multi-turn coding agents, tool-calling loops, and customer support bots.",
          "OpenAI uses fully automatic prompt caching on prefixes of 1,024 tokens or longer with zero write surcharge and zero storage fee, giving teams effortless 50% (GPT-4o) to 75% (GPT-4.1) savings as long as static content stays at the front of the prompt. Google Gemini's explicit Context Caching is purpose-built for massive contexts (32K to 200K+ tokens such as full video transcripts, codebases, or legal binders) where a 75% read discount easily dwarfs the $1.00–$4.50/1M token-hour storage fee once hourly query volume crosses the break-even threshold.",
        ],
      },
      {
        heading: "Real-World Worked Example: Tool-Use Agent on Claude Sonnet 4",
        paragraphs: [
          "Suppose a US fintech SaaS runs a multi-tool AI analyst on Claude Sonnet 4 ($3.00/1M input, $0.30/1M cached read, $15.00/1M output). Every request shares a 12,000-token prefix containing compliance rules and 25 JSON tool schemas, plus 600 dynamic user tokens and 450 output tokens. The app handles 250 requests per hour across 14 active hours per day (105,000 requests/month), achieving an 85% cache hit rate with 2 cache refreshes per hour.",
          "Without prompt caching, the shared prefix alone costs (105,000 × 12,000 / 1M) × $3.00 = $3,780.00/month. Adding dynamic input ($189.00) and output ($708.75) yields an uncached baseline of $4,677.75/month.",
          "With prompt caching enabled, 85% of prefix reads drop to $0.30/1M ($321.30), the 15% cache misses cost $567.00, and 840 monthly cache write surcharges (2/hr × 420 hrs × 12K tokens × $0.75 surcharge) add just $7.56. Total monthly spend plunges from $4,677.75 to $1,793.61—a net savings of $2,884.14 per month ($34,610/year), cutting the overall bill by 61.7% with a break-even threshold of only 1 request per hour.",
        ],
      },
      {
        heading: "5 Engineering Practices to Maximize Prompt Cache Hit Rates",
        paragraphs: [
          "Even a 1-character change near the top of your prompt invalidates the entire downstream KV cache. Follow these five rules to keep hit rates above 85%:",
        ],
        bullets: [
          "Never inject live timestamps or request UUIDs into the system prompt: Move volatile metadata (current time, user name, session ID) into the final user message after the cached prefix.",
          "Freeze JSON tool schema ordering: Serialize tool definitions deterministically (alphabetical keys) so deployments do not accidentally bust caches.",
          "Keep shared prefixes above the 1,024-token minimum: Shorter prefixes are ignored by provider caches; consolidate few-shot examples and style guides into the static header.",
          "Use sticky routing for multi-turn sessions: Route consecutive turns of an agent loop to the same provider region and model snapshot to preserve warm cache locality.",
          "Separate tenant-specific RAG chunks from global instructions: Place global instructions first with a cache breakpoint, then append tenant-specific context second.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the minimum token length for LLM prompt caching?",
        answer:
          "OpenAI and Anthropic Claude Sonnet/Opus require a minimum cacheable prefix of 1,024 tokens (Claude Haiku requires 2,048 tokens). Google Gemini explicit Context Caching is most effective on larger prefixes starting at 2,048 to 32,768+ tokens.",
      },
      {
        question: "Does prompt caching also reduce Time-to-First-Token (TTFT) latency?",
        answer:
          "Yes. Because the provider skips prefill computation on cached tokens, prompt caching typically cuts Time-to-First-Token (TTFT) latency by 50% to 80% on long 10K–100K token prompts in addition to lowering costs.",
      },
      {
        question: "When can prompt caching actually cost MORE than uncached requests?",
        answer:
          "Prompt caching loses money only when traffic is too sparse to offset overhead—for example, paying Gemini's hourly context storage fee on a 100K-token cache that receives fewer than 2–3 queries per hour, or refreshing an Anthropic cache on every single call with a 0% hit rate.",
      },
      {
        question: "Does prompt caching discount output tokens?",
        answer:
          "No. Prompt caching applies strictly to repeated input prefix tokens. Generated output tokens are always billed at the model's standard output rate.",
      },
      {
        question: "How long do prompt caches stay warm?",
        answer:
          "Anthropic's default ephemeral cache stays warm for 5 minutes (extending on each hit, with optional 1-hour extended caching). OpenAI automatic caches typically persist for 5–10 minutes of inactivity, while Google Gemini explicit caches let you set a custom TTL in minutes or hours.",
      },
    ],
  },
];
