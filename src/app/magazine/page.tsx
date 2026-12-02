import type { Metadata } from "next";
import Link from "next/link";
import { listBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "매거진 | 태영목공",
  description: "태영목공 매거진 - 목공·단열·조명 부분시공을 고르기 전에 알아두면 좋은 정보를 정리했습니다.",
  alternates: { canonical: "/magazine" },
};

// ISR: 블로그와 같은 5분 주기.
export const revalidate = 300;

function fmtDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return "";
  }
}

/** 매거진 — 블로그와 같은 글 표(blog_posts)에서 `metadata.section='magazine'` 글만(2026-12-02). */
export default async function MagazineListPage() {
  const posts = await listBlogPosts("magazine");

  return (
    <div>
      <section style={{ padding: "140px 24px 40px", textAlign: "center", background: "linear-gradient(135deg, #1B5BD8, #0f3a99)", color: "#fff" }}>
        <div className="gp-inner">
          <p style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.15em", opacity: 0.9 }}>MAGAZINE</p>
          <h1 style={{ fontSize: 40, fontWeight: 800, margin: "12px 0 0" }}>매거진</h1>
          <p style={{ marginTop: 12, fontSize: 15, opacity: 0.85 }}>목공·단열·조명 부분시공을 고르기 전에 알아두면 좋은 정보를 정리했습니다.</p>
        </div>
      </section>

      <section className="gp-section">
        <div className="gp-inner">
          {posts.length === 0 ? (
            <p style={{ textAlign: "center", color: "#737373" }}>준비 중입니다. 곧 새 글로 찾아뵙겠습니다.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {posts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/magazine/${p.slug}`}
                  className="gp-card tg-lift"
                  style={{ padding: 24, textDecoration: "none", color: "inherit", display: "block" }}
                >
                  <span style={{ display: "inline-block", padding: "4px 10px", background: "#eef4ff", color: "#1B5BD8", fontSize: 12, fontWeight: 700, borderRadius: 999 }}>
                    매거진
                  </span>
                  <h2 style={{ marginTop: 14, fontSize: 16, fontWeight: 700, color: "#121212", lineHeight: 1.5 }}>{p.title}</h2>
                  {p.excerpt ? (
                    <p style={{ marginTop: 8, fontSize: 13, color: "#737373", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {p.excerpt}
                    </p>
                  ) : null}
                  <div style={{ marginTop: 14, fontSize: 12, color: "#999" }}>
                    <span>{fmtDate(p.display_date)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
