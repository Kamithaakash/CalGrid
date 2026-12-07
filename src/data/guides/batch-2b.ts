import {
  PRICING_LAST_UPDATED_ISO,
  PRICING_UPDATED_BADGE,
} from "@/data/pricing-rates";
import type { CalculatorMeta } from "@/data/calculators";

export const BATCH_2B_CALCULATORS: readonly CalculatorMeta[] = [
  // 11. S3 vs. Cloudflare R2 Storage & Egress Calculator
  {
    slug: "aws-s3-vs-cloudflare-r2-cost",
    category: "cloud",
    title: "AWS S3 vs. Cloudflare R2 Storage & Egress Calculator",
    shortTitle: "S3 vs. Cloudflare R2",
    metaTitle: "AWS S3 vs. Cloudflare R2 Storage & Egress Calculator",
    metaDescription:
      "Compare AWS S3 Standard ($0.023/GB + $0.09/GB egress) vs. Cloudflare R2 ($0.015/GB + $0 egress) monthly storage, operations, and bandwidth bills.",
    summary:
      "Calculate exact monthly and annual savings when moving media assets, user uploads, and AI datasets from AWS S3 to zero-egress Cloudflare R2 object storage.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "cloudflare-workers-vs-aws-lambda-cost",
      "video-streaming-bandwidth-cost-calculator",
      "vercel-bandwidth-overage-calculator",
      "neon-vs-supabase-pricing-calculator",
    ],
    benchmarks: [
      {
        provider: "AWS S3 Standard",
        tier: "us-east-1 Storage",
        rate: "$0.023 / GB-month",
        notes: "First 50 TB tier; 11 nines durability with lifecycle tiering.",
      },
      {
        provider: "AWS S3 Standard",
        tier: "Internet Egress",
        rate: "$0.09 / GB (after 100GB free)",
        notes: "Primary cost driver for media apps, downloads, and multi-cloud datasets.",
      },
      {
        provider: "Cloudflare R2",
        tier: "Standard Storage",
        rate: "$0.015 / GB-month (10GB free)",
        notes: "35% cheaper storage than S3 Standard with full S3 SDK compatibility.",
      },
      {
        provider: "Cloudflare R2",
        tier: "Internet Egress",
        rate: "$0.00 / GB (Always Free)",
        notes: "Zero bandwidth fees whether serving 100 GB or 100 TB per month.",
      },
    ],
    guideSections: [
      {
        heading: "How AWS S3 and Cloudflare R2 Object Storage Billing Works",
        paragraphs: [
          "Cloud object storage invoices consist of three components: stored volume per GB-month, API request operations (Class A writes such as PUT, POST, and LIST versus Class B reads such as GET and HEAD), and outbound internet data transfer (egress). While AWS S3 Standard is priced competitively for cold storage at $0.023/GB, its $0.09/GB internet egress tax turns public file delivery into a massive recurring expense.",
          "Cloudflare R2 implements the S3 API natively so existing AWS SDK codebases can migrate with minimal configuration changes, while pricing storage 35% lower ($0.015/GB after 10 GB free) and eliminating egress charges completely ($0.00/GB). Our calculator models storage, Class A/B operations, and egress across both providers so you can quantify your exact monthly and annual savings.",
        ],
        formula:
          "S3 Total = (GB × $0.023) + (ClassAM × $5.00) + (ClassBM × $0.40) + max(0, EgressGB - 100) × $0.09; R2 Total = max(0, GB - 10) × $0.015 + BillableOps + $0 Egress",
      },
      {
        heading: "Why Egress Fees Dominate Media, SaaS, and AI Workloads",
        paragraphs: [
          "Whenever your stored files are read more than once per month by external users, browsers, mobile apps, or multi-cloud GPU training clusters, AWS egress fees quickly dwarf storage costs. Serving just 5 TB of user-uploaded images, podcast episodes, or software binaries from S3 costs $441/month in egress alone—nearly 10x the cost of storing 2 TB of data.",
          "For AI engineering teams renting GPUs on RunPod, Lambda Cloud, or CoreWeave, storing training checkpoints, LoRA weights, and multimodal datasets on Cloudflare R2 lets GPU nodes pull terabytes of training data across clouds without paying a $90-per-terabyte exit toll. AWS S3 remains compelling primarily when your data stays strictly inside the same AWS region (for example, S3 feeding EC2, Athena, or SageMaker inside `us-east-1`, where intra-region transfer is free) or when you rely on ultra-cold Glacier Deep Archive ($0.00099/GB).",
        ],
      },
      {
        heading: "Real-World Worked Example: 2 TB Media App with 5 TB Monthly Egress",
        paragraphs: [
          "Suppose a US creator-economy SaaS stores 2,000 GB (2 TB) of user-uploaded assets, serves 5,000 GB (5 TB) of outbound monthly traffic, and executes 2 million Class A uploads and 20 million Class B reads per month.",
          "On AWS S3 Standard (`us-east-1`): Storage costs 2,000 × $0.023 = $46.00, Class A + B operations cost (2 × $5.00) + (20 × $0.40) = $18.00, and 4,900 billable GB of egress cost $441.00—totaling $505.00/month ($6,060/year). Notice that egress accounts for 87.3% of the entire AWS S3 bill.",
          "On Cloudflare R2: Storage costs (1,990 × $0.015) = $29.85, operations after free allowances (1M Class A × $4.50 + 10M Class B × $0.36) cost $8.10, and egress is $0.00—totaling just $37.95/month ($455/year). Migrating this single bucket saves $467.05/month ($5,605/year), a 92.5% reduction.",
        ],
      },
      {
        heading: "5 Ways to Optimize Cloud Object Storage Spend",
        paragraphs: [
          "Cut storage and bandwidth bills further with these five architecture patterns:",
        ],
        bullets: [
          "Place a custom Cloudflare domain in front of R2 buckets: Caching hot images and static assets at the Cloudflare edge eliminates Class B GET operation charges on repeated hits.",
          "Use R2 Sippy for zero-downtime migration from S3: Sippy copies objects incrementally from S3 to R2 on first read without paying a huge upfront bulk egress fee.",
          "Compress uploads into WebP/AVIF and Zstd before PUT: Trimming average asset size by 40% lowers both storage GB and delivery latency.",
          "Set object lifecycle expiration rules on temp uploads: Auto-delete abandoned multipart uploads and temporary export zips after 7 days.",
          "Keep S3 Glacier Deep Archive only for 7-year compliance backups: Use R2 for active public delivery and Glacier only for cold regulatory archives that are rarely retrieved.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is Cloudflare R2 truly S3 API-compatible?",
        answer:
          "Yes. R2 supports standard S3 SDKs (`@aws-sdk/client-s3`, `boto3`, `rclone`, Terraform) including presigned URLs and multipart uploads. Switching usually requires only updating your endpoint URL and access keys.",
      },
      {
        question: "Are there any hidden egress fees on Cloudflare R2?",
        answer:
          "No. Cloudflare R2 charges $0.00 per GB for outbound internet bandwidth regardless of whether traffic goes through a custom domain, Workers, or presigned URLs.",
      },
      {
        question: "What if I put AWS CloudFront in front of AWS S3?",
        answer:
          "CloudFront includes 1 TB/month of free outbound data transfer and drops S3 origin transfer fees to $0, after which CloudFront egress is ~$0.085/GB in the US/EU—slightly cheaper than raw S3 ($0.09/GB), but still far more expensive than R2's $0 egress above 1 TB.",
      },
      {
        question: "What counts as Class A vs. Class B operations?",
        answer:
          "Class A operations mutate or list bucket state (PUT, POST, COPY, LIST, CreateMultipartUpload). Class B operations read existing objects (GET, HEAD).",
      },
      {
        question: "When is AWS S3 still better than Cloudflare R2?",
        answer:
          "Keep data in AWS S3 if all consumers live inside the same AWS VPC/region (where transfer is free), or if you need Glacier Deep Archive ($0.00099/GB) or advanced S3 Object Lock compliance features.",
      },
    ],
  },

  // 12. CDN & Video Streaming Bandwidth Cost Calculator
  {
    slug: "video-streaming-bandwidth-cost-calculator",
    category: "cloud",
    title: "CDN & Video Streaming Bandwidth Cost Calculator",
    shortTitle: "Video Streaming Cost",
    metaTitle: "Video Streaming Bandwidth Cost Calculator (Stream vs. Mux)",
    metaDescription:
      "Compare Cloudflare Stream, Mux Video, and AWS CloudFront + S3 monthly storage, transcoding, and playback delivery costs for SaaS and courses.",
    summary:
      "Compare monthly video hosting and delivery bills across Cloudflare Stream, Mux Video, and AWS S3 + CloudFront based on stored minutes, watched minutes, and bitrate.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "aws-s3-vs-cloudflare-r2-cost",
      "vercel-bandwidth-overage-calculator",
      "cloudflare-workers-vs-aws-lambda-cost",
      "ai-image-video-api-cost-calculator",
    ],
    benchmarks: [
      {
        provider: "Cloudflare Stream",
        tier: "Minute-Based Hosting",
        rate: "$5/1K stored min + $1/1K delivered",
        notes: "Free adaptive HLS/DASH encoding; predictable pricing independent of bitrate.",
      },
      {
        provider: "Mux Video",
        tier: "Developer Video API",
        rate: "$3/1K stored + $1.20/1K 1080p min",
        notes: "Includes advanced playback QoE analytics; charges ~$15/1K min for new encoding.",
      },
      {
        provider: "AWS S3 + CloudFront",
        tier: "DIY Bitrate Egress",
        rate: "$0.023/GB storage + $0.085/GB egress",
        notes: "Costs scale linearly with bitrate (1080p ~5 Mbps = 2.25 GB/hr); DIY transcoding.",
      },
    ],
    guideSections: [
      {
        heading: "How Video Streaming Costs Scale: Minutes vs. Gigabytes",
        paragraphs: [
          "Video hosting providers fall into two distinct pricing models: minute-based video platforms (Cloudflare Stream and Mux) and gigabyte-based CDN delivery (AWS S3 + CloudFront or BunnyCDN). Converting between minutes and gigabytes requires your average playback bitrate: at 5 Mbps (standard 1080p HLS), one minute of video transfers 37.5 MB (0.0375 GB), meaning 1,000 watched minutes consume 37.5 GB of CDN egress.",
          "Our calculator translates your library duration, monthly watched minutes, new uploads, and target bitrate into an apples-to-apples monthly comparison across Cloudflare Stream, Mux, and AWS S3 + CloudFront so you can pick the lowest-cost stack before scaling your course platform, LMS, or video SaaS.",
        ],
        formula:
          "GB per Minute = (BitrateMbps × 60) / 8,000; CloudFront Delivery = WatchedMin × GB/Min × $0.085; Cloudflare Stream = (StoredMin/1K)×$5 + (WatchedMin/1K)×$1",
      },
      {
        heading: "Cloudflare Stream vs. Mux vs. AWS CloudFront in 2026",
        paragraphs: [
          "Cloudflare Stream ($5 per 1,000 stored minutes, $1 per 1,000 delivered minutes, $0 encoding) is remarkably predictable for high-viewership platforms: whether a viewer streams 720p or crisp 1080p, 1,000 minutes always cost exactly $1.00. At 5 Mbps (37.5 GB per 1,000 minutes), AWS CloudFront charges ~$3.19 per 1,000 minutes—more than 3x Cloudflare Stream's delivery rate—before even counting AWS MediaConvert transcoding fees.",
          "Mux shines for product teams that need sub-second startup telemetry, live streaming ingest, instant clipping, and fine-grained per-title encoding profiles. Its lower storage rate ($3/1K min vs. Cloudflare's $5/1K min) makes Mux competitive for massive long-tail UGC libraries where millions of uploaded minutes are stored but watched infrequently. AWS CloudFront + S3 only beats minute-based pricing at ultra-low audio/slides bitrates (<1.5 Mbps) or when negotiating enterprise 100 TB+ committed CDN contracts.",
        ],
      },
      {
        heading: "Real-World Worked Example: SaaS Video App (500K Monthly Minutes)",
        paragraphs: [
          "Suppose a US Loom-style async video SaaS stores 10,000 minutes of hosted recordings, uploads 1,000 new minutes per month, and delivers 500,000 watched minutes/month at 5 Mbps (1080p). That equals ~375 GB stored and 18,750 GB (18.75 TB) delivered each month.",
          "On Cloudflare Stream: Storage costs (10 × $5) = $50.00, encoding is $0, and delivery costs (500 × $1) = $500.00—totaling $550.00/month ($6,600/year).",
          "On Mux Video: Storage costs (10 × $3) = $30.00, encoding 1,000 new minutes costs $15.00, and 1080p delivery costs (500 × $1.20) = $600.00—totaling $645.00/month ($7,740/year). On AWS S3 + CloudFront, S3 storage is just $8.63, but 18,750 GB of CloudFront egress costs $1,593.75—totaling $1,602.38/month ($19,229/year) without transcoding. Cloudflare Stream saves over $12,600/year compared to CloudFront.",
        ],
      },
      {
        heading: "5 Ways to Lower Video Streaming & CDN Bills",
        paragraphs: [
          "Optimize video delivery margins across any platform with these five practices:",
        ],
        bullets: [
          "Default embeds to 720p on mobile viewports: Mobile screens rarely benefit from 5+ Mbps 1080p streams, cutting CDN gigabytes by 50% on bitrate-billed CDNs.",
          "Disable autoplay on hidden or below-the-fold players: Use IntersectionObserver so videos buffer only when actually scrolled into view.",
          "Archive unwatched UGC videos after 180 days: Move stale recordings older than 6 months to cold R2/S3 storage to slash per-minute hosting fees.",
          "Use signed tokens and domain restrictions: Prevent hotlinking and unauthorized scraping from draining your monthly delivered-minute quota.",
          "Encode screen recordings with lower frame rates (15–24 fps): SaaS tutorials and slide decks look crisp at 1.5–2 Mbps instead of 6 Mbps.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much bandwidth does 1 hour of 1080p video streaming use?",
        answer:
          "At a typical 5 Mbps adaptive HLS bitrate, 1 hour (60 minutes) of 1080p video consumes roughly 2.25 GB of data transfer. Lower-motion 720p tutorials (~2.5 Mbps) use about 1.12 GB per hour.",
      },
      {
        question: "Does Cloudflare Stream charge for video encoding or transcoding?",
        answer:
          "No. Cloudflare Stream includes adaptive bitrate transcoding (HLS/DASH) for free; you pay only for stored minutes ($5/1K min) and delivered minutes ($1/1K min).",
      },
      {
        question: "Why is Mux slightly more expensive than Cloudflare Stream on delivery?",
        answer:
          "Mux includes advanced developer workflows such as live-to-VOD clipping, instant audio tracks, real-time QoE buffering analytics, and lower storage pricing ($3/1K min vs. $5/1K min), which justifies the small delivery premium for video-first apps.",
      },
      {
        question: "Can I host MP4 videos directly on Cloudflare R2 for $0 egress?",
        answer:
          "Yes for short background loops or downloadable assets, though R2 does not automatically transcode adaptive HLS streams. Combining DIY FFmpeg HLS transcoding with R2 storage is popular for ultra-low-cost setups at large scale.",
      },
      {
        question: "How does video duration affect billing if a viewer watches only 30 seconds?",
        answer:
          "Both Cloudflare Stream and Mux bill delivered minutes based on actual segments streamed/buffered—not the total length of the video file.",
      },
    ],
  },

  // 13. Kubernetes vs. Managed PaaS Cost Estimator
  {
    slug: "kubernetes-vs-paas-cost-calculator",
    category: "cloud",
    title: "Kubernetes vs. Managed PaaS Cost Estimator",
    shortTitle: "Kubernetes vs. PaaS",
    metaTitle: "Kubernetes (EKS/GKE) vs. Render & Railway Cost Estimator",
    metaDescription:
      "Compare all-in total cost of ownership (TCO) between AWS EKS/GKE Kubernetes ($73 control plane + nodes + DevOps hours) vs. Render and Railway PaaS.",
    summary:
      "Compare both raw cloud infrastructure bills and all-in TCO (including DevOps maintenance hours) across AWS EKS/GKE, Render, and Railway.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "cloudflare-workers-vs-aws-lambda-cost",
      "neon-vs-supabase-pricing-calculator",
      "vercel-bandwidth-overage-calculator",
      "aws-s3-vs-cloudflare-r2-cost",
    ],
    benchmarks: [
      {
        provider: "AWS EKS / GKE",
        tier: "Control Plane + Networking",
        rate: "$73/mo + ~$55/mo ALB/NAT",
        notes: "Fixed baseline overhead before provisioning a single worker node.",
      },
      {
        provider: "AWS EKS / GKE",
        tier: "Worker Compute (EC2)",
        rate: "~$26/vCPU + $3.50/GB RAM",
        notes: "Lowest raw compute unit price at scale, but requires cluster ops.",
      },
      {
        provider: "Render",
        tier: "Managed PaaS Containers",
        rate: "~$36/vCPU + $7/GB RAM",
        notes: "Zero-config deploys, auto TLS, preview envs, and 100GB included egress.",
      },
      {
        provider: "Railway Pro",
        tier: "Usage-Based PaaS",
        rate: "$20 base + $20/vCPU + $10/GB RAM",
        notes: "Billed per second of actual CPU/RAM used; ideal for variable workloads.",
      },
    ],
    guideSections: [
      {
        heading: "Why Raw Compute Pricing Misleads Startups on Kubernetes",
        paragraphs: [
          "On paper, raw EC2 or GCE worker nodes behind AWS EKS or Google GKE cost 30% to 50% less per vCPU than managed Platform-as-a-Service (PaaS) providers like Render or Railway. However, comparing raw virtual machine prices ignores two massive hidden costs of running Kubernetes in production: fixed cluster infrastructure overhead and recurring platform engineering hours.",
          "Every EKS or GKE cluster starts with a $73/month control plane fee plus $45–$75/month for Application Load Balancers, NAT Gateways, and log ingestion before serving a single customer request. More importantly, Kubernetes requires ongoing engineer time for quarterly version upgrades, Ingress/cert-manager maintenance, IAM/RBAC policies, and Helm chart debugging. Our calculator computes both raw infrastructure spend and true all-in Total Cost of Ownership (TCO) so CTOs can see the exact crossover scale.",
        ],
        formula:
          "K8s All-In TCO = $73 ControlPlane + $55 ALB/NAT + (vCPU×$26 + RAM×$3.50) + Egress + (OpsHours × EngineerRate)",
      },
      {
        heading: "When Managed PaaS Wins vs. When Kubernetes Pays Off",
        paragraphs: [
          "For teams under 20–30 engineers running fewer than 24–32 vCPUs of production services, Render and Railway win overwhelmingly on all-in TCO. Even if raw PaaS compute costs $150/month more than EC2 nodes, saving 10–15 hours/month of a senior US engineer's time ($95–$130/hour loaded) delivers $1,000+ per month in net economic value—while letting product engineers ship customer features instead of debugging YAML.",
          "Kubernetes crosses over and becomes a smart financial investment once your footprint grows past ~40–64+ vCPUs (especially with 1-year Savings Plans or Spot worker nodes), when you need strict multi-tenant VPC isolation and SOC 2/HIPAA network controls, or when you run stateful GPU/ML inference clusters alongside microservices.",
        ],
      },
      {
        heading: "Real-World Worked Example: 8 vCPU / 16 GB Growth SaaS",
        paragraphs: [
          "Consider a Series A SaaS running 8 vCPUs and 16 GB of RAM across web, API, and background worker containers, with 400 GB of monthly outbound bandwidth and 12 hours/month of Kubernetes maintenance at a $95/hour US loaded engineer cost.",
          "On AWS EKS: Raw infra totals $73 (control plane) + $55 (ALB/NAT) + $208 (8 vCPU) + $56 (16 GB RAM) + $36 (egress) = $428.00/month. Adding 12 hours of DevOps maintenance ($1,140.00) brings all-in TCO to $1,568.00/month ($18,816/year).",
          "On Railway Pro: Raw infra totals $20 + $160 (vCPU) + $160 (RAM) + $40 (egress) = $380.00/month, plus minimal PaaS ops (~1.8 hrs = $171.00) = $551.00/month all-in ($6,612/year). On Render, raw infra is $430.00/month ($601.00/month all-in). Staying on a managed PaaS saves over $12,200/year in engineering and infra TCO at this stage.",
        ],
      },
      {
        heading: "5 Ways to Optimize Container & Cluster Hosting Spend",
        paragraphs: [
          "Keep container hosting lean whether you run PaaS or Kubernetes:",
        ],
        bullets: [
          "Delay Kubernetes until you exceed ~32+ vCPUs or have a dedicated SRE: Premature K8s adoption is one of the most expensive engineering bottlenecks for seed startups.",
          "Use Railway for bursty workers and Render for predictable 24/7 APIs: Railway's per-second billing shines when services idle 60% of the day.",
          "Run AWS EKS worker nodes on Graviton (ARM64) + Spot instances: Combining ARM64 with Spot capacity for stateless pods cuts raw EC2 compute by 50%–70%.",
          "Replace NAT Gateways with VPC Endpoints for S3/DynamoDB: AWS NAT Gateway per-GB processing fees ($0.045/GB) silently inflate EKS networking bills.",
          "Keep static frontends off container clusters entirely: Host Next.js static builds on Cloudflare Pages ($0 bandwidth) instead of burning container RAM serving HTML.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much does an empty AWS EKS cluster cost per month?",
        answer:
          "Before running any application pods, an AWS EKS cluster with one control plane ($73/mo), one Application Load Balancer (~$20/mo), and one NAT Gateway (~$35/mo) costs roughly $128/month.",
      },
      {
        question: "At what scale does Kubernetes become cheaper than Render or Railway?",
        answer:
          "On raw cloud invoices alone, EKS/GKE starts beating PaaS around 16–24 vCPUs. When factoring in realistic DevOps maintenance hours, Kubernetes typically becomes cheaper all-in above 48–64+ vCPUs (especially with Reserved Instances or Spot nodes).",
      },
      {
        question: "Is Railway cheaper than Render?",
        answer:
          "Railway bills strictly by actual per-second CPU and RAM usage, making it cheaper for bursty apps and staging environments. Render bills flat monthly rates per container tier, which can be slightly cheaper for steady 100%-utilized memory-heavy apps.",
      },
      {
        question: "What if I already have a dedicated DevOps team on payroll?",
        answer:
          "Set the Kubernetes Maintenance Hours slider to 0 to compare pure cloud infrastructure invoices side-by-side without labor overhead.",
      },
      {
        question: "Does GKE Autopilot eliminate the $73/month Kubernetes control plane fee?",
        answer:
          "Google Cloud offers one free GKE Autopilot cluster management fee per billing account (saving $73/month on your first cluster), though per-pod vCPU/RAM rates are slightly higher than raw GCE Standard nodes.",
      },
    ],
  },

  // 14. AI Wrapper SaaS Gross Margin Calculator
  {
    slug: "ai-saas-gross-margin-calculator",
    category: "saas",
    title: "AI Wrapper SaaS Gross Margin Calculator",
    shortTitle: "AI SaaS Gross Margin",
    metaTitle: "AI Wrapper SaaS Gross Margin Calculator (2026)",
    metaDescription:
      "Calculate AI SaaS gross margin %, net profit per user, Stripe fees (2.9% + $0.30), LLM API COGS, and power-user break-even request caps.",
    summary:
      "Model your AI SaaS subscription pricing, per-user LLM token COGS, Stripe payment fees, and hosting costs to calculate true gross margin % and power-user break-even caps.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "stripe-fee-calculator",
      "openai-vs-claude-api-cost",
      "gemini-api-pricing-calculator",
      "llm-prompt-caching-savings-calculator",
    ],
    benchmarks: [
      {
        provider: "US SaaS Benchmark",
        tier: "Traditional B2B SaaS",
        rate: "80% – 85% Gross Margin",
        notes: "Near-zero marginal hosting COGS per active subscriber.",
      },
      {
        provider: "US AI SaaS Benchmark",
        tier: "Healthy Venture-Grade AI SaaS",
        rate: "70% – 80% Gross Margin",
        notes: "Requires model routing, prompt caching, and usage caps.",
      },
      {
        provider: "Warning Zone",
        tier: "Unoptimized AI Wrapper",
        rate: "40% – 60% Gross Margin",
        notes: "Common when offering 'unlimited' flagship LLM usage on $19–$29 plans.",
      },
      {
        provider: "Payment Processing",
        tier: "Stripe US Domestic",
        rate: "2.9% + $0.30 / invoice",
        notes: "Consumes ~3.9% of a $29/mo subscription before AI costs.",
      },
    ],
    guideSections: [
      {
        heading: "How AI SaaS Gross Margin & Unit Economics Work",
        paragraphs: [
          "Traditional B2B SaaS enjoys 80%–85% gross margins because serving one extra user costs pennies in database and CDN compute. AI-powered SaaS introduces variable per-request inference COGS that scale directly with user engagement: your most active, loyal power users can paradoxically become your least profitable customers if your subscription plan is mispriced.",
          "Our calculator computes your exact per-user Cost of Goods Sold (COGS) across three buckets—LLM API token spend (based on your selected model, requests/user, and input/output tokens), Stripe processing fees (2.9% + $0.30), and non-LLM hosting/vector DB costs—then calculates total MRR, monthly gross profit, gross margin percentage, and the exact monthly request count where a single power user flips margin-negative.",
        ],
        formula:
          "Gross Margin % = ((Price - (AiCogsPerUser + StripeFee + InfraPerUser)) / Price) × 100; Power-User Cap = floor((Price - StripeFee - InfraPerUser) / CostPerRequest)",
      },
      {
        heading: "Protecting Margins Against the 'Unlimited AI' Trap",
        paragraphs: [
          "Offering unlimited GPT-4.1 or Claude Sonnet 4 requests on a $29/month plan is the fastest way for a fast-growing AI startup to run out of cash. Even if your average user executes 250 requests/month (yielding a healthy 80%+ margin), the top 5% of power users routinely execute 3,000 to 10,000 requests/month—burning $40 to $150 in API credits on a $29 seat.",
          "Top-performing US AI SaaS companies solve this with a three-part pricing strategy: (1) transparent monthly credit or message allowances paired with automatic overage packs, (2) tiered model access (routing free/starter turns to Gemini 2.5 Flash or GPT-4o mini and reserving Claude Sonnet 4 / GPT-4.1 for Pro seats), and (3) aggressive prompt caching on shared system prompts and workspace context.",
        ],
      },
      {
        heading: "Real-World Worked Example: $29/Month B2B AI Copilot (500 Users)",
        paragraphs: [
          "Suppose a US B2B writing and research SaaS charges $29/month across 500 paying subscribers ($14,500 MRR). Each subscriber averages 250 requests/month on OpenAI GPT-4.1 ($2.00/1M input, $8.00/1M output) with 1,500 input tokens and 450 output tokens per request, plus $0.75/user in database/hosting COGS.",
          "Each request costs (0.0015 × $2.00) + (0.00045 × $8.00) = $0.0066, so 250 requests cost $1.65/user. Adding Stripe fees ($29 × 2.9% + $0.30 = $1.14/user) and hosting ($0.75/user) gives total COGS of $3.54/user—leaving $25.46 gross profit per user and a stellar 87.8% gross margin ($12,730/month gross profit). However, the Power-User Break-Even Cap is 4,107 requests/month—meaning any single user exceeding ~137 requests/day loses money unless throttled or upgraded.",
        ],
      },
      {
        heading: "5 Ways to Push AI SaaS Gross Margins Above 80%",
        paragraphs: [
          "Use these five FinOps and pricing levers before raising prices:",
        ],
        bullets: [
          "Implement smart model routing: Send 70% of simple tasks to Gemini 2.5 Flash ($0.30/$2.50) or GPT-4o mini ($0.15/$0.60) and reserve flagship models for complex generation.",
          "Turn on prompt caching immediately: Caching static system prompts and tool definitions slashes input COGS by 50%–90% with zero UX impact.",
          "Offer annual billing discounts (2 months free): Collecting $290 once per year cuts Stripe's $0.30 fixed transaction fee by 91% and improves cash flow.",
          "Set soft fair-use limits and usage-based top-ups: Convert your heaviest 5% of users from margin drains into your highest-ARPU expansion revenue.",
          "Track per-tenant API spend in real time: Tag every LLM request with `organization_id` so you spot runaway loops or compromised API keys within minutes.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is a good gross margin for an AI SaaS company?",
        answer:
          "US venture investors and SaaS operators generally target 70%–80%+ gross margin for AI SaaS. Margins below 60% signal excessive flagship model spend or underpriced flat-rate tiers.",
      },
      {
        question: "Should Stripe fees be included in SaaS COGS?",
        answer:
          "Yes. Under standard SaaS accounting (GAAP/ASC 606), payment gateway processing fees (2.9% + $0.30), cloud hosting, database costs, and LLM API inference bills are all direct COGS deducted to arrive at Gross Profit.",
      },
      {
        question: "Why does switching from Claude Sonnet 4 to Gemini 2.5 Flash change margins so much?",
        answer:
          "Claude Sonnet 4 costs $3.00/1M input and $15.00/1M output, whereas Gemini 2.5 Flash costs $0.30/1M input and $2.50/1M output—cutting LLM COGS per user by roughly 6x to 8x.",
      },
      {
        question: "What is the Power-User Break-Even Cap?",
        answer:
          "It is the exact number of monthly AI requests at which one subscriber's API spend plus Stripe and hosting costs equals 100% of their subscription fee. Above this threshold, that customer generates negative gross profit.",
      },
      {
        question: "Should AI SaaS companies use flat-rate or credit-based pricing?",
        answer:
          "Hybrid pricing works best: charge a predictable monthly base subscription (e.g., $29/mo) that includes a generous credit allowance covering 95% of users, plus transparent usage top-ups or Pro tiers for power users.",
      },
    ],
  },

  // 15. Stripe & Payment Gateway Fee Calculator (US & International)
  {
    slug: "stripe-fee-calculator",
    category: "saas",
    title: "Stripe & Payment Gateway Fee Calculator",
    shortTitle: "Stripe Fee Calculator",
    metaTitle: "Stripe Fee Calculator (2026 US, Intl & Reverse Pass-Through)",
    metaDescription:
      "Calculate exact Stripe fees (2.9% + $0.30 US, 4.4% Intl, 0.8% ACH), net payout, and reverse fee pass-through invoice amounts vs. PayPal and Paddle.",
    summary:
      "Calculate exact Stripe processing fees, net payouts, and reverse pass-through invoice amounts across US cards, international FX, ACH Direct Debit, and Stripe Billing.",
    updatedLabel: PRICING_UPDATED_BADGE,
    lastModified: PRICING_LAST_UPDATED_ISO,
    priority: 0.9,
    published: true,
    relatedSlugs: [
      "ai-saas-gross-margin-calculator",
      "vercel-bandwidth-overage-calculator",
      "gemini-api-pricing-calculator",
      "openai-vs-claude-api-cost",
    ],
    benchmarks: [
      {
        provider: "Stripe (US)",
        tier: "Domestic Card",
        rate: "2.9% + $0.30",
        notes: "Standard US online credit/debit card rate (Visa, Mastercard, Amex).",
      },
      {
        provider: "Stripe (US)",
        tier: "International Card / +FX",
        rate: "4.4% + $0.30 (5.4% w/ FX)",
        notes: "+1.5% for non-US issued cards and +1.0% if currency conversion is required.",
      },
      {
        provider: "Stripe (US)",
        tier: "ACH Direct Debit",
        rate: "0.8% (Capped at $5.00)",
        notes: "Best option for B2B invoices above $625—maximum fee is always $5.00.",
      },
      {
        provider: "PayPal US",
        tier: "Standard Checkout",
        rate: "3.49% + $0.49",
        notes: "Higher baseline fee than Stripe on domestic US card transactions.",
      },
      {
        provider: "Paddle / Lemon Squeezy",
        tier: "Merchant of Record (MoR)",
        rate: "5.0% + $0.50",
        notes: "Higher fee includes global sales tax, EU/UK VAT, and compliance filings.",
      },
    ],
    guideSections: [
      {
        heading: "How Stripe Fees & Reverse Pass-Through Math Work",
        paragraphs: [
          "Standard US Stripe card processing deducts 2.9% + $0.30 from every successful transaction. While forward fee calculation is straightforward, agencies, consultants, and SaaS founders frequently get reverse fee pass-through wrong: simply adding 2.9% + $0.30 to a $100 invoice ($103.20) still leaves you short because Stripe charges 2.9% on the extra $3.20 as well.",
          "To receive an exact target payout in your bank account, you must divide by (1 − FeeRate). Our calculator computes both directions simultaneously—your net payout on a charge AND the exact invoice amount to bill if you want to net 100% of your target amount—while comparing Stripe side-by-side against PayPal Standard and Merchant of Record platforms (Paddle / Lemon Squeezy).",
        ],
        formula:
          "Forward Net = Amount - (Amount × Rate + Fixed); Reverse Charge = (TargetNet + Fixed) / (1 - Rate)",
      },
      {
        heading: "Hidden Stripe Add-Ons: International Cards, FX & Stripe Billing",
        paragraphs: [
          "Many SaaS founders model 2.9% + $0.30 in their financial projections and are surprised when their effective Stripe fee lands between 4.2% and 5.6%. Three common add-ons explain the gap: (1) Stripe Billing adds +0.7% on recurring subscription volume, (2) International cards issued outside the US add +1.5% (4.4% + $0.30 total), and (3) automatic currency conversion adds another +1.0% (5.4% + $0.30 total).",
          "At international + Billing rates (~6.1% + $0.30), a Merchant of Record like Paddle or Lemon Squeezy (5.0% + $0.50) can actually cost LESS than Stripe while automatically handling US state sales tax, UK VAT, and EU GST compliance—making MoRs especially attractive for global indie SaaS businesses selling to Tier-1 countries.",
        ],
      },
      {
        heading: "Real-World Worked Example: $100 Charge & $2,500 B2B Invoice",
        paragraphs: [
          "On a $100.00 US domestic card payment via Stripe (2.9% + $0.30), the fee is $3.20 (3.20% effective rate) and your net payout is $96.80. If you want to net exactly $100.00 after Stripe fees, you must charge ($100.00 + $0.30) / (1 − 0.029) = $103.30. Stripe takes ($103.30 × 2.9% + $0.30) = $3.30, leaving exactly $100.00.",
          "Now compare a $2,500 B2B agency retainer invoice: on a US credit card (2.9% + $0.30), Stripe takes $72.80. Switching that same invoice to Stripe ACH Direct Debit (0.8% capped at $5.00) drops the fee from $72.80 down to exactly $5.00—saving $67.80 per invoice ($813.60/year per client)!",
        ],
      },
      {
        heading: "5 Ways to Reduce Stripe & Payment Processing Fees",
        paragraphs: [
          "Keep more of your top-line revenue with these five payment optimization tactics:",
        ],
        bullets: [
          "Enable ACH Direct Debit for invoices over $500: Because Stripe caps ACH fees at $5.00, every $2,000+ B2B invoice saves $53+ compared to credit cards.",
          "Promote annual plans over monthly micro-subscriptions: On a $9/month plan, the $0.30 fixed fee adds 3.3% extra drag (6.2% total); annual billing ($90/year) cuts the effective fee to 3.23%.",
          "Settle in multiple currencies if you have large UK/EU volume: Holding GBP or EUR balances avoids the 1.0% FX conversion surcharge.",
          "Compare Stripe + Tax + Billing vs. a Merchant of Record: Once international volume exceeds 40%, calculate total all-in fees including Stripe Tax (0.5%) and Stripe Billing (0.7%).",
          "Request custom interchange-plus pricing above $1M/year: Once annual card volume crosses $1M, Stripe's sales team can negotiate custom volume discounts.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much does Stripe charge on a $100 payment?",
        answer:
          "On a standard US domestic card (2.9% + $0.30), Stripe charges $3.20 on a $100 payment, leaving you with a $96.80 net payout. To receive exactly $100.00 net, charge $103.30.",
      },
      {
        question: "What is the Stripe ACH Direct Debit fee cap?",
        answer:
          "Stripe ACH Direct Debit costs 0.8% per transaction and is capped at a maximum of $5.00—meaning any US bank payment of $625 or more costs a flat $5.00.",
      },
      {
        question: "Does Stripe refund processing fees when I issue a customer refund?",
        answer:
          "No. Under Stripe's standard terms, the original 2.9% + $0.30 processing fee is not returned when you refund a payment, though Stripe does not charge an additional fee to process the refund.",
      },
      {
        question: "Is it legal to pass Stripe credit card fees on to US customers?",
        answer:
          "Credit card surcharging is permitted in most US states (typically capped at 3%–4% and requiring clear disclosure before checkout), but is restricted or prohibited in a few jurisdictions like Massachusetts and Connecticut. Always check local laws or bake fees into your base pricing.",
      },
      {
        question: "Why does Stripe Billing add an extra 0.7%?",
        answer:
          "Stripe Billing is an optional subscription management suite (recurring invoicing, dunning, proration, customer portal) billed at 0.7% of Billing volume on top of standard card processing fees.",
      },
    ],
  },
];
