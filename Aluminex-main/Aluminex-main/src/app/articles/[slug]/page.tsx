import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ALUMNI_ARTICLE_SHOWCASE } from "@/data/alumniArticleShowcase";
import { withBasePath } from "@/lib/basePath";

export default async function AlumniArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ALUMNI_ARTICLE_SHOWCASE.find((item) => item.slug === slug);
  if (!article) notFound();

  const relatedArticles = ALUMNI_ARTICLE_SHOWCASE.filter(
    (item) => item.slug !== article.slug
  ).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#14213D]">
      <Header onOpenSearch={() => {}} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/#articles"
          className="mb-6 inline-flex text-sm font-bold text-[#14213D] hover:text-[#A8570A] hover:underline"
        >
          ← Back to Alumni articles
        </Link>

        <article>
          <div className="relative mx-auto aspect-video w-full max-h-[420px] overflow-hidden rounded-xl border border-[#DDE2EA] bg-[#14213D]">
            <Image
              src={withBasePath(article.coverImage)}
              alt={article.title}
              fill
              priority
              unoptimized
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-cover"
            />
          </div>

          <header className="mx-auto mt-8 max-w-[820px]">
            <span className="inline-flex rounded-full bg-[#14213D] px-3 py-1 text-xs font-bold text-white">
              {article.topic}
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#14213D] sm:text-4xl">
              {article.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#DDE2EA] bg-[#14213D]">
                <Image
                  src={withBasePath(article.avatarImage)}
                  alt=""
                  fill
                  unoptimized
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-[150px]">
                <p className="m-0 text-sm font-bold text-[#14213D]">{article.author}</p>
                <p className="m-0 mt-0.5 text-xs text-[#4A5568]">
                  PPGIT · Class of {article.batch}
                </p>
              </div>
              <p className="m-0 text-xs text-[#4A5568]">
                {article.date} <span aria-hidden="true">·</span> {article.readTime}
              </p>
            </div>
          </header>

          <div className="mx-auto mt-8 max-w-[720px] text-[18px] leading-[1.7] text-[#334155]">
            <p className="m-0">{article.intro}</p>
            <blockquote className="my-8 border-l-4 border-[#FCA311] pl-5 text-xl font-bold leading-relaxed text-[#14213D]">
              “{article.pullQuote}”
            </blockquote>
            {article.sections.map((section) => (
              <section key={section.heading} className="mt-8">
                <h2 className="mb-3 text-2xl font-bold leading-tight text-[#14213D]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-0 mb-5">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
            <p className="mt-0">{article.closing}</p>
          </div>
        </article>

        <section className="mx-auto mt-14 max-w-[1000px]" aria-labelledby="related-articles">
          <h2 id="related-articles" className="mb-5 text-2xl font-bold text-[#14213D]">
            Related articles
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedArticles.map((related) => (
              <Link
                key={related.slug}
                href={`/articles/${related.slug}`}
                className="group flex min-w-0 overflow-hidden rounded-xl border border-[#DDE2EA] bg-white transition-shadow hover:shadow-md"
              >
                <div className="relative h-24 w-24 shrink-0 bg-[#14213D]">
                  <Image
                    src={withBasePath(related.coverImage)}
                    alt=""
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#A8570A]">
                    {related.topic} · {related.readTime}
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-[#14213D] group-hover:text-[#3157A4]">
                    {related.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
