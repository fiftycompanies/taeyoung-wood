import type { Metadata } from "next";
import Link from "next/link";
import { MAG } from "@/components/section-switch";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, cleanBlogContent } from "@/lib/blog";
import { blogMetadata } from "@/lib/blog-metadata";
import { SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;
export const dynamicParams = true;

const PHONE_TEL = ["050", "7458", "4929"].join("");
const PHONE_DISPLAY = ["050", "7458", "4929"].join("-");

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return "";
  }
}

/** 매거진 글만 연다 — 블로그 글을 이 주소로 열면 404(같은 글 두 주소 방지, 2026-12-02). */
async function load(slug: string) {
  const post = await getBlogPostBySlug(decodeURIComponent(slug));
  return post && post.section === "magazine" ? post : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) return { title: "매거진 | 태영목공" };
  return {
    ...blogMetadata({ slug: post.slug, title: post.title, excerpt: post.excerpt, image: post.thumbnail_url }, SITE_URL, "/magazine"),
    ...(post.visibility.index ? {} : { robots: { index: false, follow: post.visibility.follow } }),
  };
}

export default async function MagazinePostPage({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) notFound();

  return (
    <article>
      <section style={{ padding: "140px 24px 40px", background: `linear-gradient(135deg, ${MAG.dark}, ${MAG.mid})`, color: "#fff" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <Link href="/magazine" style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, textDecoration: "none" }}>← 매거진 목록으로</Link>
          <p style={{ marginTop: 20, fontSize: 12, fontWeight: 800, letterSpacing: "0.1em", opacity: 0.9 }}>{post.visibility.archived ? "보관" : "매거진 · 목공 정보"}</p>
          <h1 style={{ marginTop: 12, fontSize: 32, fontWeight: 800, lineHeight: 1.3 }}>{post.title}</h1>
          <div style={{ marginTop: 16, fontSize: 13, opacity: 0.8 }}>{fmtDate(post.display_date)}</div>
        </div>
      </section>

      <section className="gp-section">
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px" }}>
          <div className="prose" dangerouslySetInnerHTML={{ __html: cleanBlogContent(post.content, post.images ?? undefined) }} />
          <div style={{ marginTop: 40, padding: 24, background: "#f5f5f5", borderRadius: 12 }}>
            <strong>부분시공 견적이 필요하신가요?</strong>
            <p style={{ marginTop: 8, color: "#555" }}>현장 사진과 원하는 시공 범위를 문자로 보내주시면 참고 견적 안내드립니다. 확정 견적은 실측 후 진행.</p>
            <a href={`tel:${PHONE_TEL}`} style={{ display: "inline-flex", marginTop: 16, padding: "12px 24px", background: "#1B5BD8", color: "#fff", fontWeight: 700, borderRadius: 999, textDecoration: "none" }}>
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>
    </article>
  );
}
