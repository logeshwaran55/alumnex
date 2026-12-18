export interface AlumniArticleShowcaseItem {
  slug: string;
  title: string;
  topic: string;
  readTime: string;
  author: string;
  batch: string;
  date: string;
  coverImage: string;
  avatarImage: string;
  intro: string;
  sections: Array<{
    heading: string;
    paragraphs: [string, string];
  }>;
  pullQuote: string;
  closing: string;
}

export const ALUMNI_ARTICLE_SHOWCASE: AlumniArticleShowcaseItem[] = [
  {
    slug: "small-language-models-edge",
    title: "Taking Small Language Models from Lab Bench to the Edge",
    topic: "AI",
    readTime: "7 min read",
    author: "Sowmya Soundararajan",
    batch: "2014",
    date: "October 12, 2026",
    coverImage: "/images/ppg-tech-campus.jpg",
    avatarImage: "/images/hero-campus.jpg",
    intro:
      "A useful language model is not always the largest one. In product environments where data must stay local and a response must arrive in milliseconds, careful compression and a clear deployment target can matter more than parameter count.",
    sections: [
      {
        heading: "Start with a device budget",
        paragraphs: [
          "We began by profiling the hardware that would run the model: available memory, sustained power, and the latency users could tolerate. That simple inventory ruled out a number of impressive research checkpoints before any fine-tuning began.",
          "Quantization reduced weight storage, while structured pruning removed redundant capacity. We evaluated each change against a fixed set of domain questions so that a smaller file did not quietly become a less dependable assistant.",
        ],
      },
      {
        heading: "Measure the whole experience",
        paragraphs: [
          "Model latency is only one part of a useful interaction. Tokenization, prompt construction, cold starts, and the final handoff to an application all contribute to the time a person waits for an answer.",
          "We now ship a small benchmark alongside every candidate build. It records quality, memory, and end-to-end response time on representative devices, giving the team a repeatable way to make trade-offs.",
        ],
      },
    ],
    pullQuote:
      "The best edge model is the one that meets its quality target on the device your users actually have.",
    closing:
      "The result is a model that can work offline, keep sensitive prompts on-device, and remain responsive through a long day. Starting with constraints made the engineering decisions clearer and the finished feature more trustworthy.",
  },
  {
    slug: "rust-services-production",
    title: "What We Learned Rebuilding a Busy Service in Rust",
    topic: "Rust",
    readTime: "6 min read",
    author: "Karthik Subramanian",
    batch: "2013",
    date: "September 26, 2026",
    coverImage: "/images/ppg-tech-entrance.jpg",
    avatarImage: "/images/hero-grad-hall.jpg",
    intro:
      "A growing API had reached the point where operational predictability mattered as much as feature velocity. We chose Rust for a new service boundary, not as a rewrite of everything, but as a focused way to make one high-volume path easier to reason about.",
    sections: [
      {
        heading: "Make the boundary explicit",
        paragraphs: [
          "The first step was a versioned request and response contract. We kept the existing service in place, routed a small percentage of traffic to the new implementation, and compared outputs before changing any user-facing behavior.",
          "Rust's type system helped make invalid states harder to represent, but the useful work was agreeing on ownership, error categories, and which component was responsible for retries.",
        ],
      },
      {
        heading: "Treat observability as part of the feature",
        paragraphs: [
          "We added tracing IDs and a small set of service-level measurements before the first production rollout. Those signals made it possible to spot a slow downstream dependency without guessing from a single aggregate latency number.",
          "A gradual rollout gave the team room to compare resource use and error rates under real traffic. When the evidence looked good, we increased traffic in steps and retained an easy rollback path.",
        ],
      },
    ],
    pullQuote:
      "A safe migration is a series of small, observable decisions—not one dramatic switch.",
    closing:
      "The new service now handles its intended workload with more predictable memory use and clear failure modes. More importantly, the team has a migration pattern it can reuse without turning every modernization into a platform-wide rewrite.",
  },
  {
    slug: "electric-vehicle-battery-health",
    title: "Making EV Battery Health Easier to Understand",
    topic: "EV",
    readTime: "8 min read",
    author: "Karthik Subramanian",
    batch: "2013",
    date: "August 18, 2026",
    coverImage: "/images/ppg-arts-group.jpg",
    avatarImage: "/images/ppg-tech-campus.jpg",
    intro:
      "A battery dashboard is valuable only when its estimates help people make a decision. Our team set out to turn noisy sensor readings into a useful picture of battery health for engineers, service teams, and vehicle owners.",
    sections: [
      {
        heading: "Build a trustworthy signal",
        paragraphs: [
          "Temperature, charging history, and driving patterns can all change how a battery behaves. We combined these signals with controlled test data and made uncertainty visible instead of presenting every estimate as an exact measurement.",
          "The pipeline checks incoming measurements for gaps and outliers before they reach the health model. When the data is incomplete, the interface explains that limitation and avoids overconfident recommendations.",
        ],
      },
      {
        heading: "Design for the next action",
        paragraphs: [
          "A single score is easy to scan, but it does not explain what changed. We paired the score with a short trend, a plain-language explanation, and the most relevant charging or service guidance.",
          "We tested the early dashboard with technicians who work on these vehicles every day. Their feedback helped us simplify the labels and focus attention on changes that deserve a closer look.",
        ],
      },
    ],
    pullQuote:
      "Good battery analytics should explain what it knows, what it does not, and what to do next.",
    closing:
      "The updated experience gives teams a shared view of battery condition without hiding the uncertainty in the underlying data. That makes maintenance conversations more specific and helps owners understand how daily choices affect long-term performance.",
  },
  {
    slug: "reliable-data-pipelines",
    title: "Designing Data Pipelines That Recover Gracefully",
    topic: "Data",
    readTime: "5 min read",
    author: "Dr. K. Anandakrishnan",
    batch: "2012",
    date: "July 30, 2026",
    coverImage: "/images/hero-grad-sunset.jpg",
    avatarImage: "/images/hero-campus.jpg",
    intro:
      "A dependable data pipeline is not one that never fails. It is one that makes failure visible, limits the damage, and gives operators a safe path to resume work without producing confusing duplicate records.",
    sections: [
      {
        heading: "Make each stage replayable",
        paragraphs: [
          "We split ingestion, validation, and publishing into stages with explicit inputs and outputs. A failed validation can now be corrected and rerun without asking the source system to resend an entire day of data.",
          "Stable event identifiers make retries idempotent. That small contract lets the pipeline safely process a delivery more than once while ensuring the published dataset remains consistent.",
        ],
      },
      {
        heading: "Give operators useful signals",
        paragraphs: [
          "Dashboards now surface the age of the latest successful data, the number of rejected records, and the stage currently waiting for attention. Alerts include a run identifier so an operator can find the exact logs immediately.",
          "We also practice recovery with representative failure cases. A documented, tested recovery procedure is far more valuable than a long runbook no one has used before.",
        ],
      },
    ],
    pullQuote:
      "Recovery belongs in the design; it should not be invented during an incident.",
    closing:
      "These changes have made delayed data easier to diagnose and safer to replay. The team spends less time reconstructing what happened and more time improving the quality of the data people rely on.",
  },
];
