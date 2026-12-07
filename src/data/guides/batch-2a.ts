import {
  PRICING_LAST_UPDATED_ISO,
  PRICING_UPDATED_BADGE,
} from "@/data/pricing-rates";
import type { CalculatorMeta } from "@/data/calculators";

export const BATCH_2A_CALCULATORS: readonly CalculatorMeta[] = [
  // 6. AI Image & Video Generation API Cost Calculator
  {
    slug: "ai-image-video-api-cost-calculator",
    category: "ai",
    title: "AI Image & Video Generation API Cost Calculator",
    shortTitle: "AI Image & Video API",
    metaTitle: "AI Image & Video API Cost Calculator (Flux, Veo, Sora)",
    metaDescription:
      "Estimate bulk monthly AI image and video generation API costs across Flux.1, OpenAI gpt-image-1, Midjourney, Runway Gen-4, Google Veo 3, and Sora 2.",
    summary:
      "Calculate monthly and per-asset generation bills across Flux, OpenAI gpt-image-1, Runway Gen-4, Kling, Google Veo 3, and Sora 2—including realistic prompt reroll overhead.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "gemini-api-pricing-calculator",
      "self-hosted-llm-gpu-vs-api-cost",
      "openai-vs-claude-api-cost",
      "ai-voice-agent-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Black Forest Labs",
        tier: "Flux.1 Schnell",
        rate: "$0.003 / image",
        notes: "Ultra-fast 4-step generation for previews, drafts, and consumer apps.",
      },
      {
        provider: "Black Forest Labs",
        tier: "Flux 1.1 Pro",
        rate: "$0.04 / image",
        notes: "Commercial photorealism and e-commerce product photography.",
      },
      {
        provider: "OpenAI",
        tier: "gpt-image-1 (Med / High)",
        rate: "$0.042 – $0.167 / image",
        notes: "Strong instruction following and crisp in-image typography.",
      },
      {
        provider: "Runway",
        tier: "Gen-4 Turbo",
        rate: "$0.05 / video sec",
        notes: "$0.25 per 5-second clip; widely used for ad creatives and B-roll.",
      },
      {
        provider: "Google / OpenAI",
        tier: "Veo 3 / Sora 2 (1080p)",
        rate: "$0.35 – $0.40 / video sec",
        notes: "$1.75–$3.20 per 5–8s cinema clip with native audio and physics.",
      },
    ],
    guideSections: [
      {
        heading: "How AI Image & Video API Billing Works",
        paragraphs: [
          "Unlike text LLMs billed per million tokens, generative media APIs bill either per output image (based on resolution and quality tier) or per generated second of video. The biggest hidden cost driver in real-world creative SaaS apps is regeneration overhead: end users rarely accept the first generated image or video clip. Across production design tools and ad-creative platforms, teams typically observe 20% to 60% extra rerolls due to prompt iteration, text rendering fixes, or motion artifacts.",
          "Our calculator multiplies your target delivered images and video seconds by the selected provider's per-unit rate, then applies your retry/reroll overhead multiplier so you can see both your total monthly invoice and your true effective unit cost per published asset.",
        ],
        formula:
          "Monthly Media Cost = (MonthlyImages × RatePerImage + MonthlyVideos × AvgSeconds × RatePerSec) × (1 + RetryOverhead% / 100)",
      },
      {
        heading: "Choosing the Right Image & Video Tier for SaaS Margins",
        paragraphs: [
          "The price spread between draft and flagship media APIs exceeds 50x. Flux.1 Schnell ($0.003 per image) lets you generate 100,000 preview thumbnails for just $300, whereas OpenAI gpt-image-1 High ($0.167 per image) costs $16,700 for the same count. Smart creative platforms adopt a two-stage workflow: generate 4 cheap draft variations on Flux Schnell for $0.012 total, let the user pick their favorite composition, and render only the final chosen asset on Flux 1.1 Pro or gpt-image-1.",
          "In generative video, per-second rates dominate unit economics. Runway Gen-4 Turbo ($0.05/second, or $0.25 for a 5-second clip) is roughly 7x to 8x less expensive than flagship cinema models like Google Veo 3 ($0.35/second) and OpenAI Sora 2 ($0.40/second). For social media schedulers and e-commerce product reels, starting with an image-to-video pipeline (generating a locked keyframe with Flux Pro first, then animating it on Runway Gen-4) cuts wasted video retries dramatically.",
        ],
      },
      {
        heading: "Real-World Worked Example: E-Commerce Ad Creative Studio",
        paragraphs: [
          "Consider a US DTC e-commerce platform delivering 10,000 final product images on Flux 1.1 Pro ($0.04/image) and 500 five-second product video clips on Runway Gen-4 Turbo ($0.05/second) per month, with a 20% reroll overhead.",
          "Base image cost is 10,000 × $0.04 = $400.00, and base video cost is 500 × 5 × $0.05 = $125.00 ($525.00 subtotal). Applying 20% retry overhead brings billed volume to 12,000 images ($480.00) and 3,000 video seconds ($150.00), for a total monthly API bill of $630.00 ($7,560/year). Effective unit costs land at $0.048 per delivered image and $0.30 per delivered 5-second video clip—leaving ample room for an 80%+ gross margin on a $49/month creator plan.",
        ],
      },
      {
        heading: "5 Engineering Levers to Cut Generative Media Costs",
        paragraphs: [
          "Protect your creative SaaS margins with these five production optimizations:",
        ],
        bullets: [
          "Generate low-cost previews first: Render 4 thumbnails on Flux.1 Schnell ($0.003 each) and upscale or re-render only the winning selection on Pro models.",
          "Use image-to-video instead of text-to-video: Locking framing and brand colors in a $0.04 image before animating prevents burning $1.50+ video retries.",
          "Enforce credit-based billing for video tiers: Never offer unlimited 1080p video generation on flat-rate $19/month subscriptions—one power user can wipe out your monthly profit.",
          "Cache prompt-seeded templates on Cloudflare R2: Serve reusable background plates and brand assets from zero-egress object storage rather than regenerating them.",
          "Evaluate dedicated GPU endpoints above $3,000/month: For open-weight Flux models, self-hosting on rented GPUs can cut per-image costs by 50%–70% at steady utilization.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why should I include retry overhead in AI image and video budgets?",
        answer:
          "Users frequently regenerate images or video clips to refine composition, lighting, or motion. Ignoring a 20%–50% reroll rate causes production API bills to overrun initial spreadsheets by nearly half.",
      },
      {
        question: "How much does a 10-second AI video clip cost via API?",
        answer:
          "A 10-second clip costs roughly $0.50 on Runway Gen-4 Turbo ($0.05/sec), $1.40 on Kling 2.0 Pro ($0.14/sec), $3.50 on Google Veo 3 ($0.35/sec), and $4.00 on OpenAI Sora 2 ($0.40/sec) before rerolls.",
      },
      {
        question: "Is Flux.1 Schnell good enough for production apps?",
        answer:
          "Yes for fast previews, mood boards, social thumbnails, and gaming avatars. For photorealistic product photography or strict typography, pair Flux Schnell drafts with Flux 1.1 Pro or gpt-image-1 final renders.",
      },
      {
        question: "Does resolution change image generation API pricing?",
        answer:
          "Yes. Most providers price standard 1024×1024 (1 megapixel) images as 1 unit; 2K or 4K outputs typically bill linearly by megapixel count or require a separate upscaler pass.",
      },
      {
        question: "When is it cheaper to self-host Flux instead of calling an API?",
        answer:
          "If your app generates more than 50,000–75,000 Pro-quality images per month with predictable traffic, renting dedicated GPUs (such as an H100 or A100 on RunPod) typically beats per-image API pricing.",
      },
    ],
  },

  // 7. Self-Hosted GPU vs. Cloud API Break-Even Calculator
  {
    slug: "self-hosted-llm-gpu-vs-api-cost",
    category: "ai",
    title: "Self-Hosted GPU vs. Cloud API Break-Even Calculator",
    shortTitle: "Self-Hosted GPU vs. API",
    metaTitle: "Self-Hosted GPU vs. Cloud API Break-Even Calculator",
    metaDescription:
      "Compare renting H100, A100, or RTX 4090 GPUs (RunPod/Lambda) against OpenAI, Claude, and Gemini APIs. Find your exact monthly token break-even point.",
    summary:
      "Compare 24/7 or scheduled GPU rentals (RTX 4090, A100, H100) plus MLOps overhead against pay-per-token cloud LLM APIs to calculate exact break-even volume and GPU utilization.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "openai-vs-claude-api-cost",
      "gemini-api-pricing-calculator",
      "ai-image-video-api-cost-calculator",
      "llm-prompt-caching-savings-calculator",
    ],
    benchmarks: [
      {
        provider: "RunPod / Lambda",
        tier: "1× RTX 4090 (24GB)",
        rate: "$0.59/hr (~$425/mo 24/7)",
        notes: "Runs 8B–14B quantized open models at ~120 sustained tok/sec.",
      },
      {
        provider: "RunPod / Lambda",
        tier: "1× A100 80GB SXM",
        rate: "$1.69/hr (~$1,217/mo 24/7)",
        notes: "Fits 32B–70B AWQ/FP8 models at ~320 sustained tok/sec with vLLM.",
      },
      {
        provider: "RunPod / Lambda",
        tier: "1× H100 80GB SXM",
        rate: "$2.99/hr (~$2,153/mo 24/7)",
        notes: "High-throughput 70B FP8 inference at ~680 sustained tok/sec.",
      },
      {
        provider: "Cloud APIs",
        tier: "Gemini Flash / GPT-4.1 / Sonnet 4",
        rate: "$0.30–$3.00 in / $2.50–$15 out",
        notes: "Zero idle cost and instant autoscaling; ideal under 20% GPU utilization.",
      },
    ],
    guideSections: [
      {
        heading: "How the GPU vs. Cloud API Break-Even Formula Works",
        paragraphs: [
          "Self-hosting open-weight LLMs (such as Llama, Qwen, DeepSeek, or Mistral via vLLM or SGLang) flips your cost structure from variable per-token billing to fixed hourly hardware rent. A single H100 80GB SXM GPU at $2.99/hour costs $2,152.80 per 30-day month whether it processes 1 million tokens or 1 billion tokens—plus realistic MLOps overhead for load balancing, observability, and failover replicas.",
          "Our calculator computes your total monthly GPU cluster cost (GPU Count × Hourly Rate × Active Hours × 30 + MLOps Overhead), compares it against your exact monthly input and output token bill on Gemini 2.5 Flash, GPT-4.1, or Claude Sonnet 4, estimates your GPU utilization against sustained vLLM batching capacity, and calculates the exact monthly output token volume where self-hosting breaks even.",
        ],
        formula:
          "GPU Monthly Total = (GpuCount × HourlyRate × HoursPerDay × 30) + MLOpsOverhead; Cloud Monthly Total = (InputM × RateIn) + (OutputM × RateOut)",
      },
      {
        heading: "Why Utilization Rate Decides Build vs. Buy",
        paragraphs: [
          "Most startups migrate to self-hosted GPUs too early because they compare theoretical peak GPU throughput against flagship API prices while forgetting two realities: diurnal traffic valleys and high-availability redundancy. If your US B2B SaaS receives 85% of traffic during a 10-hour workday and you run 2× H100 nodes 24/7 for failover, average utilization often sits below 15%—making pay-per-token APIs like Gemini 2.5 Flash or GPT-4o mini dramatically cheaper.",
          "Self-hosting wins decisively in three scenarios: (1) high, steady monthly token volume (hundreds of millions of tokens/month replacing $8–$15/1M output APIs), (2) offline batch pipelines where you spin up GPUs for 6–8 hours per day at 90% utilization and shut them down afterward, and (3) strict US healthcare (HIPAA), defense, or financial compliance environments where prompts cannot leave a private VPC.",
        ],
      },
      {
        heading: "Real-World Worked Example: 1× H100 vs. OpenAI GPT-4.1",
        paragraphs: [
          "Suppose a US SaaS analytics platform processes 500 million input tokens and 150 million output tokens per month. On OpenAI GPT-4.1 ($2.00/1M input, $8.00/1M output), the monthly API invoice is (500 × $2.00) + (150 × $8.00) = $2,200.00/month ($26,400/year).",
          "Hosting a single H100 80GB SXM running a 70B FP8 model via vLLM 24/7 costs $2.99 × 720 hours = $2,152.80 plus $400/month in MLOps/storage overhead = $2,552.80/month. At this volume, GPT-4.1 is actually $352.80/month cheaper with zero ops burden! However, once output grows past ~174M tokens/month (or if the workload replaces Claude Sonnet 4 at $3,750/month), the H100 crosses break-even and begins saving $14,000+ per year while operating at under 10% of its sustained token capacity.",
        ],
      },
      {
        heading: "5 Ways to Optimize Self-Hosted GPU Economics",
        paragraphs: [
          "If your workload crosses break-even, use these five engineering tactics to maximize tokens per dollar:",
        ],
        bullets: [
          "Use continuous batching engines (vLLM, SGLang, or TensorRT-LLM): Continuous batching increases sustained throughput by 5x–10x compared to naive single-request serving.",
          "Deploy FP8 or AWQ 4-bit quantization: Quantizing a 70B model from FP16 to FP8 cuts VRAM requirements in half, fitting onto a single 80GB H100 instead of requiring two GPUs.",
          "Schedule non-interactive batch jobs on spot GPUs: Running nightly pipelines 8 hours/day instead of 24/7 slashes GPU rent by 66%.",
          "Enable prefix caching inside vLLM: Automatic Prefix Caching reuses KV cache blocks across shared system prompts, boosting effective throughput by 2x–4x.",
          "Lock 1-year reserved GPU commitments once traffic stabilizes: Reserved H100/A100 contracts cut hourly rates by 25%–35% versus on-demand cloud pricing.",
        ],
      },
    ],
    faqs: [
      {
        question: "At what monthly spend does self-hosting an LLM beat OpenAI or Claude?",
        answer:
          "As a rule of thumb, self-hosting a 70B model on an H100 becomes cost-competitive around $2,500–$3,500/month in flagship API spend (or ~$4,500+ when factoring a second GPU for high availability). Below $2,000/month, serverless APIs almost always win.",
      },
      {
        question: "Should I include MLOps overhead when comparing GPUs to APIs?",
        answer:
          "Yes. Self-hosting requires container orchestration, GPU health monitoring, autoscaling, model weight storage, and on-call engineering time. Ignoring $400–$1,500/month in operational overhead skews break-even math.",
      },
      {
        question: "Can a single RTX 4090 serve production LLM traffic?",
        answer:
          "Yes for 7B–14B quantized models (like Qwen 2.5 or Llama 3.1 8B) serving extraction, classification, or summarization workloads. At ~$425/month 24/7, a single RTX 4090 can output over 300M tokens/month under batching.",
      },
      {
        question: "How does self-hosting compare against Gemini 2.5 Flash?",
        answer:
          "Because Gemini 2.5 Flash is priced at just $0.30/1M input and $2.50/1M output, beating Flash on raw cost requires very high sustained utilization (typically 600M+ output tokens/month) or smaller quantized models on budget GPUs.",
      },
      {
        question: "What is the biggest hidden risk of self-hosting LLMs?",
        answer:
          "Peak-hour queuing latency. A GPU sized for average monthly volume can saturate during US business-hour spikes unless you over-provision nodes or configure hybrid overflow routing to a cloud API.",
      },
    ],
  },

  // 8. Cloudflare Workers vs. AWS Lambda Cost Calculator
  {
    slug: "cloudflare-workers-vs-aws-lambda-cost",
    category: "cloud",
    title: "Cloudflare Workers vs. AWS Lambda Cost Calculator",
    shortTitle: "Workers vs. AWS Lambda",
    metaTitle: "Cloudflare Workers vs. AWS Lambda Cost Calculator (2026)",
    metaDescription:
      "Compare Cloudflare Workers Paid ($5/mo, CPU-time billing, $0 egress) vs. AWS Lambda + API Gateway + egress fees for production serverless APIs.",
    summary:
      "Compare monthly serverless compute bills between Cloudflare Workers (CPU-time billing, zero egress) and AWS Lambda (wall-clock GB-seconds, API Gateway, and $0.09/GB egress).",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "vercel-bandwidth-overage-calculator",
      "neon-vs-supabase-pricing-calculator",
      "gemini-api-pricing-calculator",
      "vector-database-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Cloudflare Workers",
        tier: "Workers Paid ($5/mo)",
        rate: "$0.30/1M req + $0.02/1M CPU-ms",
        notes: "Includes 10M requests & 30M CPU-ms; $0 egress and $0 I/O wait billing.",
      },
      {
        provider: "AWS Lambda",
        tier: "x86 (us-east-1)",
        rate: "$0.20/1M req + $0.0000167/GB-s",
        notes: "Includes 1M req & 400K GB-s free; bills full wall-clock duration.",
      },
      {
        provider: "AWS API Gateway",
        tier: "HTTP API",
        rate: "$1.00 / 1M requests",
        notes: "Required for standard custom-domain HTTPS routing (REST API is $3.50/1M).",
      },
      {
        provider: "AWS Data Transfer",
        tier: "Internet Egress",
        rate: "$0.09 / GB (after 100GB free)",
        notes: "Major hidden cost on media, JSON APIs, and high-traffic SaaS backends.",
      },
    ],
    guideSections: [
      {
        heading: "Why Cloudflare Workers and AWS Lambda Bill Differently",
        paragraphs: [
          "The headline per-million request price ($0.30 on Cloudflare Workers vs. $0.20 on AWS Lambda) tells less than 15% of the real cost story. Three architectural billing differences separate the two platforms: CPU-time versus wall-clock duration, API Gateway surcharges, and outbound internet egress fees.",
          "When your serverless endpoint calls an external database, Stripe, or an AI API and waits 120ms for a response while using only 8ms of actual JavaScript CPU time, AWS Lambda charges you for the entire 120ms wall-clock duration multiplied by allocated RAM (GB-seconds). Cloudflare Workers charges you ONLY for the 8ms of active CPU execution—wait time on network I/O is completely free. Add AWS HTTP API Gateway ($1.00/1M requests) and AWS egress ($0.09/GB after 100GB), and Workers frequently costs 70% to 85% less for I/O-bound APIs.",
        ],
        formula:
          "Workers = $5 + max(0, Req-10M)×$0.30 + max(0, CPUms-30M)×$0.02; Lambda = ReqCost + GBsecCost + ApiGateway($1/M) + max(0, EgressGB-100)×$0.09",
      },
      {
        heading: "When Cloudflare Workers Wins vs. When AWS Lambda Wins",
        paragraphs: [
          "Cloudflare Workers dominates for public HTTPS APIs, edge middleware, authentication proxies, AI API streaming relays, webhooks, and global SaaS backends. Because Workers runs on V8 isolates across 300+ global edge locations with near-zero cold starts and $0 egress, latency and bandwidth bills both drop dramatically.",
          "AWS Lambda remains the better choice when your workload requires heavy native binaries (FFmpeg, Chromium headless PDF rendering, Python scientific libraries like NumPy/Pandas), up to 10GB of RAM, 15-minute execution timeouts, or private VPC access directly beside Amazon RDS, DynamoDB, and SQS queues without public internet hops.",
          "Latency and cold-start behavior also influence total architectural cost. AWS Lambda functions running inside a VPC or using larger container images occasionally incur 200ms–1,500ms cold starts unless you pay extra for Provisioned Concurrency, which adds fixed hourly charges even when traffic is zero. Cloudflare Workers isolates boot in under 5 milliseconds globally with zero provisioned-concurrency fees, making edge execution both faster and easier to budget for consumer-facing US and EU SaaS applications.",
        ],
      },
      {
        heading: "Real-World Worked Example: 50 Million Monthly SaaS API Requests",
        paragraphs: [
          "Consider a US SaaS API handling 50 million requests per month, averaging 8ms of CPU work, 120ms of wall-clock latency (waiting on Postgres and external APIs), 512MB of Lambda memory, and 500GB of outbound JSON egress.",
          "On Cloudflare Workers Paid, the $5 base covers 10M requests and 30M CPU-ms. The remaining 40M requests cost $12.00, and the remaining 370M CPU-ms cost $7.40, with $0 egress—totaling just $24.40/month ($293/year).",
          "On AWS Lambda (us-east-1) with HTTP API Gateway, 49M billable requests cost $9.80, 2.6M billable GB-seconds cost $43.33, HTTP API Gateway adds $50.00, and 400GB of billable egress adds $36.00—totaling $139.13/month ($1,670/year). For this I/O-heavy API, Cloudflare Workers saves $114.73/month (82.5% cheaper) while eliminating cold starts.",
        ],
      },
      {
        heading: "5 Ways to Reduce Serverless Compute Costs on Either Cloud",
        paragraphs: [
          "Whether you deploy on Cloudflare or AWS, apply these five FinOps optimizations:",
        ],
        bullets: [
          "Replace AWS REST API Gateway ($3.50/M) with HTTP API ($1.00/M) or Lambda Function URLs ($0): Dropping REST API Gateway alone cuts AWS routing bills by 70%–100%.",
          "Switch AWS Lambda to ARM64 (Graviton2): ARM64 Lambdas cost 20% less per GB-second and often execute faster than x86.",
          "Put Cloudflare CDN or CloudFront in front of read-heavy GET endpoints: Serving cached responses at the edge avoids compute invocations altogether.",
          "Right-size Lambda memory using AWS Lambda Power Tuning: Over-allocating 1,024MB RAM to an I/O-bound Node.js handler doubles your GB-second bill with zero speedup.",
          "Stream AI responses through Workers instead of Lambda: Streaming an OpenAI/Claude response for 15 seconds bills 15 full wall-clock seconds on Lambda versus <10ms of CPU time on Workers.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Cloudflare Workers really charge $0 for outbound bandwidth?",
        answer:
          "Yes. Cloudflare Workers does not charge per-GB internet egress fees, whereas AWS Lambda and API Gateway charge $0.09/GB after the first 100GB free tier.",
      },
      {
        question: "Why is AWS API Gateway often more expensive than Lambda itself?",
        answer:
          "AWS HTTP API Gateway bills $1.00 per million requests (and REST API Gateway bills $3.50 per million), which is 5x to 17.5x higher than Lambda's $0.20 per million request fee.",
      },
      {
        question: "What is the difference between CPU time and wall-clock time?",
        answer:
          "CPU time measures only the milliseconds your code actively executes instructions on the processor. Wall-clock time measures total elapsed time from request start to finish, including time spent waiting on database queries or third-party APIs.",
      },
      {
        question: "Can Cloudflare Workers run Node.js libraries and Postgres drivers?",
        answer:
          "Yes. Workers supports Node.js compatibility APIs (`nodejs_compat`), Hyperdrive connection pooling for Postgres, and serverless HTTP drivers for Neon, Supabase, and PlanetScale.",
      },
      {
        question: "When should I stick with AWS Lambda instead of Cloudflare Workers?",
        answer:
          "Choose AWS Lambda when you need Python/Java/Go native binaries, >128MB memory-heavy processing, up to 15-minute background jobs, or deep private VPC integration with existing AWS infrastructure.",
      },
    ],
  },

  // 9. Vercel Bandwidth & Edge Function Overage Calculator
  {
    slug: "vercel-bandwidth-overage-calculator",
    category: "cloud",
    title: "Vercel Bandwidth & Edge Function Overage Calculator",
    shortTitle: "Vercel Overage Cost",
    metaTitle: "Vercel Bandwidth & Pro Overage Calculator (2026)",
    metaDescription:
      "Predict Vercel Pro monthly overage charges for Fast Data Transfer ($0.15/GB), Edge Requests, Function GB-Hours, and Image Optimization before scaling.",
    summary:
      "Forecast Vercel Pro team seat costs and usage overages across Fast Data Transfer, Edge Requests, Function GB-Hours, and Image Optimization—with a live Cloudflare Pages comparison.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "cloudflare-workers-vs-aws-lambda-cost",
      "neon-vs-supabase-pricing-calculator",
      "gemini-api-pricing-calculator",
      "vector-database-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Vercel Pro",
        tier: "Team Seats",
        rate: "$20 / seat / month",
        notes: "Includes 1TB Fast Data Transfer, 10M Edge Requests, and 1,000 GB-hrs.",
      },
      {
        provider: "Vercel Pro",
        tier: "Fast Data Transfer Overage",
        rate: "$0.15 / GB ($150 / TB)",
        notes: "Primary cause of sudden bills during viral launches or uncached media loads.",
      },
      {
        provider: "Vercel Pro",
        tier: "Edge Requests Overage",
        rate: "$2.00 / 1M requests",
        notes: "Applies to every cached and uncached HTTP request hitting Vercel's edge.",
      },
      {
        provider: "Vercel Pro",
        tier: "Function Duration Overage",
        rate: "$0.18 / GB-Hour",
        notes: "Billed on SSR, API routes, and Server Actions beyond 1,000 GB-hrs/mo.",
      },
      {
        provider: "Cloudflare Pages",
        tier: "Static Export (Free)",
        rate: "$0 / unlimited bandwidth",
        notes: "Zero bandwidth overage fees and zero per-seat pricing for static Next.js exports.",
      },
    ],
    guideSections: [
      {
        heading: "How Vercel Pro Base & Overage Billing Works",
        paragraphs: [
          "Vercel Pro starts at a predictable $20 per team seat per month, bundling 1 TB (1,000 GB) of Fast Data Transfer, 10 million Edge Requests, 1,000 GB-Hours of Function Duration, and 5,000 Image Transformations. For early-stage teams inside those allowances, Vercel delivers an exceptional developer experience. However, once a Next.js app grows or hits a viral Hacker News, Product Hunt, or Reddit spike, metered overages kick in immediately.",
          "Our calculator adds your seat fees to every metered overage bucket—Fast Data Transfer at $0.15/GB ($150/TB), Edge Requests at $2.00/1M, Function Duration at $0.18/GB-Hour, and Image Transformations at $0.05/1K—and compares your total annual Vercel spend against hosting a static Next.js export on Cloudflare Pages.",
        ],
        formula:
          "Vercel Monthly = (Seats × $20) + max(0, GB-1000)×$0.15 + max(0, EdgeM-10)×$2.00 + max(0, FnGBh-1000)×$0.18 + max(0, ImgK-5)×$0.05",
      },
      {
        heading: "Why Fast Data Transfer Triggers Surprise Vercel Bills",
        paragraphs: [
          "At $0.15 per GB ($150 per TB), Fast Data Transfer is the #1 driver of unexpected Vercel invoices. Serving unoptimized hero videos, high-resolution PNGs, or heavy client-side JavaScript bundles from Vercel's edge network burns through 1 TB quickly: a 2.5 MB marketing page receiving 500,000 visits consumes 1.25 TB of bandwidth in a single month, and a viral 5-million-visit spike can easily add $1,500+ in bandwidth overages overnight.",
          "Image Optimization and SSR Function GB-Hours are the second major surprise. If every product card triggers dynamic `next/image` transformations across dozens of breakpoints, or if bots crawl dynamic SSR pages without caching, Function GB-Hours and Edge Request overages compound rapidly alongside bandwidth.",
        ],
      },
      {
        heading: "Real-World Worked Example: 3-Person Growing SaaS (2.5 TB Bandwidth)",
        paragraphs: [
          "Consider a 3-developer SaaS startup on Vercel Pro serving 2,500 GB (2.5 TB) of Fast Data Transfer, 25 million Edge Requests, 1,400 Function GB-Hours, and 20,000 Image Transformations per month.",
          "Team seats cost 3 × $20 = $60.00. Bandwidth overage (1,500 GB × $0.15) adds $225.00, Edge Request overage (15M × $2.00) adds $30.00, Function Duration overage (400 GB-hrs × $0.18) adds $72.00, and Image Optimization overage (15K × $0.05) adds $0.75. Total monthly spend reaches $387.75 ($4,653/year)—over 6x the $60 base seat fee.",
          "By offloading static images and videos to Cloudflare R2 ($0 egress) or deploying static marketing and calculator sites on Cloudflare Pages ($0 unlimited bandwidth), teams routinely eliminate 80%–100% of recurring frontend bandwidth overages.",
        ],
      },
      {
        heading: "5 Ways to Prevent Vercel Bandwidth & Function Overages",
        paragraphs: [
          "Set up these five guardrails before your next product launch:",
        ],
        bullets: [
          "Configure Vercel Spend Management hard caps: Enable soft alerts at 50%/75% and an automatic pause or webhook trigger before runaway bot traffic drains your card.",
          "Offload images, PDFs, and videos to Cloudflare R2 or BunnyCDN: Never serve large static media files through Vercel Fast Data Transfer at $0.15/GB.",
          "Convert content and tool pages to Static Site Generation (SSG): Pre-rendered HTML avoids burning Function GB-Hours on every crawler hit.",
          "Block aggressive AI scrapers and bad bots: Unchecked scraper floods burn both Edge Requests ($2/M) and bandwidth without generating revenue.",
          "Evaluate Cloudflare Pages for static-first Next.js sites: Static export (`output: 'export'`) on Cloudflare Pages delivers unlimited free bandwidth and zero per-seat fees.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much does 1 TB of extra bandwidth cost on Vercel Pro?",
        answer:
          "Beyond the 1 TB included in Vercel Pro, Fast Data Transfer costs $0.15 per GB—which equals $150 per additional terabyte.",
      },
      {
        question: "Do static pages on Vercel still count toward Edge Requests and bandwidth?",
        answer:
          "Yes. Even statically generated HTML, CSS, and JS files served from Vercel's CDN count toward both your 1 TB Fast Data Transfer allowance and your 10M Edge Requests allowance.",
      },
      {
        question: "How can I avoid Vercel bandwidth bills for a Next.js site?",
        answer:
          "Offload heavy media assets to Cloudflare R2 ($0 egress) or deploy your Next.js static export (`output: 'export'`) directly to Cloudflare Pages, which includes unlimited free static bandwidth.",
      },
      {
        question: "What are Vercel Spend Management controls?",
        answer:
          "Vercel Pro includes Spend Management settings that send email/webhook notifications at configurable dollar thresholds and can optionally pause production projects if unexpected traffic exceeds your maximum monthly budget.",
      },
      {
        question: "Does Vercel Pro charge $20 for every GitHub contributor?",
        answer:
          "Yes. Every team member who pushes commits that trigger deployments on a Vercel Pro team requires a $20/month seat.",
      },
    ],
  },

  // 10. Serverless Postgres Pricing Calculator (Neon vs. Supabase)
  {
    slug: "neon-vs-supabase-pricing-calculator",
    category: "cloud",
    title: "Serverless Postgres Pricing Calculator (Neon vs. Supabase)",
    shortTitle: "Neon vs. Supabase",
    metaTitle: "Neon vs. Supabase Pricing Calculator (2026 Postgres)",
    metaDescription:
      "Compare Neon Postgres (Launch $19/mo, CU-hours, branches) vs. Supabase Pro ($25/mo, dedicated compute tiers, storage, egress) for SaaS apps.",
    summary:
      "Compare monthly Postgres bills between Neon Launch (autoscaling CU-hours + database branching) and Supabase Pro (always-on compute tiers + storage + egress).",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "vector-database-cost-calculator",
      "cloudflare-workers-vs-aws-lambda-cost",
      "vercel-bandwidth-overage-calculator",
      "gemini-api-pricing-calculator",
    ],
    benchmarks: [
      {
        provider: "Neon Postgres",
        tier: "Launch Plan ($19/mo)",
        rate: "10GB + 300 CU-hrs included",
        notes: "Scales to zero when idle; overages at $0.35/GB storage and $0.16/CU-hr.",
      },
      {
        provider: "Neon Postgres",
        tier: "Extra Preview Branches",
        rate: "$1.50 / branch / month (above 10)",
        notes: "Instant copy-on-write Postgres branches for GitHub PR previews.",
      },
      {
        provider: "Supabase",
        tier: "Pro Plan ($25/mo)",
        rate: "8GB disk + 250GB egress + $10 compute credit",
        notes: "Includes Auth, Storage, Realtime, and Edge Functions alongside Postgres.",
      },
      {
        provider: "Supabase",
        tier: "Compute Add-Ons",
        rate: "$15 Small · $60 Med · $110 Large · $210 XL",
        notes: "Always-on dedicated RAM/CPU instances (first $10 covered by Pro credit).",
      },
    ],
    guideSections: [
      {
        heading: "How Neon and Supabase Postgres Pricing Models Differ",
        paragraphs: [
          "Both Neon and Supabase offer managed PostgreSQL with `pgvector` support, yet their billing architectures serve fundamentally different traffic curves. Neon separates storage from stateless compute and bills active Compute Unit hours (CU-hours) at $0.16/CU-hr after 300 included hours on the $19/month Launch plan—automatically suspending compute to zero during idle periods.",
          "Supabase Pro ($25/month) bundles a full backend-as-a-service platform (Postgres, Auth, Object Storage, Realtime subscriptions, and Edge Functions) with an always-on compute instance, 8 GB of disk ($0.125/GB overage), 250 GB of egress ($0.09/GB overage), and a $10 monthly compute credit. Our calculator models both platforms side-by-side across your exact storage, active compute hours, branch count, instance tier, and egress volume.",
        ],
        formula:
          "Neon = $19 + max(0, GB-10)×$0.35 + max(0, CUh-300)×$0.16 + max(0, Branches-10)×$1.50; Supabase = $25 + max(0, TierCost-$10) + max(0, GB-8)×$0.125 + max(0, Egress-250)×$0.09",
      },
      {
        heading: "When Neon Saves Money vs. When Supabase Wins",
        paragraphs: [
          "Neon excels for bursty workloads, multi-environment preview branches, internal B2B tools, and SaaS apps that sit idle overnight. If your database runs at 0.5–1 CU for 8 hours/day and scales to zero the other 16 hours, you stay comfortably inside Neon's $19/month Launch plan while getting instant copy-on-write database branches for every pull request.",
          "Supabase wins decisively when your app has steady 24/7 traffic, large storage footprints (>50 GB, where Supabase's $0.125/GB disk is nearly 3x cheaper than Neon's $0.35/GB), or when you leverage Supabase Auth, Row Level Security (RLS), and Storage instead of paying separately for Clerk, Auth0, and S3. A steady 24/7 2-vCPU database consumes ~1,440 CU-hours/month on Neon (~$201/month in compute alone), whereas a dedicated always-on Supabase Medium (4GB RAM) instance costs just $75/month total including the Pro plan.",
        ],
      },
      {
        heading: "Real-World Worked Example: 25 GB Growth SaaS Database",
        paragraphs: [
          "Consider a growing B2B SaaS application with 25 GB of Postgres data, 450 active CU-hours/month on Neon (autoscaling during US business hours), 12 preview branches, a Supabase Small (2GB RAM) compute tier equivalent, and 300 GB of monthly database egress.",
          "On Neon Launch: $19.00 base + (15 GB × $0.35 = $5.25 storage) + (150 CU-hrs × $0.16 = $24.00 compute) + (2 extra branches × $1.50 = $3.00) = $51.25/month ($615/year).",
          "On Supabase Pro: $25.00 base + ($15 Small − $10 credit = $5.00 compute) + (17 GB × $0.125 = $2.13 storage) + (50 GB × $0.09 = $4.50 egress) = $36.63/month ($440/year). In this steady-traffic scenario, Supabase saves $14.62/month (28.5%) while also bundling Auth and Storage.",
        ],
      },
      {
        heading: "5 Ways to Optimize Serverless Postgres Costs",
        paragraphs: [
          "Keep your Postgres infrastructure predictable as you scale with these five practices:",
        ],
        bullets: [
          "Set an explicit Neon autoscaling ceiling and idle suspend timeout: Cap max CU (e.g., 2 CU) and set scale-to-zero to 5 minutes so runaway queries or dev branches cannot rack up unexpected CU-hours.",
          "Add composite indexes to stop full table scans: Slow sequential scans keep Neon compute awake longer and force premature Supabase RAM upgrades.",
          "Cache read-heavy catalog queries at the edge (Cloudflare KV / Redis): Serving static metadata from cache slashes both Supabase egress ($0.09/GB) and database CPU load.",
          "Auto-delete stale Neon preview branches on PR merge: Cleaning up old GitHub preview branches keeps you inside the 10 included branches.",
          "Use connection pooling (PgBouncer / Supavisor / Neon Pooler): Pooling prevents serverless functions from exhausting Postgres connections and forcing unnecessary compute tier upgrades.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is Neon cheaper than Supabase for a side project or MVP?",
        answer:
          "Both offer generous $0 free tiers. On paid plans, Neon Launch ($19/mo) is cheaper for bursty or low-traffic apps that scale to zero, while Supabase Pro ($25/mo) is often better value if you also need built-in Auth, Storage, and steady 24/7 uptime.",
      },
      {
        question: "What is a Compute Unit hour (CU-hour) in Neon?",
        answer:
          "1 Compute Unit (CU) equals 1 vCPU and 4 GB of RAM. Running a 1-CU database continuously for 1 hour consumes 1 CU-hour; running a 0.25-CU database for 4 hours also consumes 1 CU-hour.",
      },
      {
        question: "Why does Supabase become cheaper than Neon at 24/7 steady traffic?",
        answer:
          "Neon bills metered compute per CU-hour ($0.16/CU-hr), which adds up when a database never idles (24/7 at 2 CU = 1,440 CU-hrs/mo). Supabase bills flat monthly rates for always-on dedicated compute instances ($15–$110/mo), which is much more predictable at 100% uptime.",
      },
      {
        question: "Do both Neon and Supabase support pgvector for AI RAG apps?",
        answer:
          "Yes. Both platforms run standard PostgreSQL with first-class `pgvector` and HNSW indexing support, making either a strong choice for unified relational + vector search under 5M embeddings.",
      },
      {
        question: "Does Supabase Pro include multiple projects in one $25 plan?",
        answer:
          "The $25/month Pro subscription covers your organization and includes a $10 compute credit (covering one Micro instance). Each additional always-on project requires its own compute add-on starting at $10/month for Micro.",
      },
    ],
  },
];
