import type { Metadata } from "next";
import Link from "next/link";
import { listBlogPosts, type BlogPost } from "@/lib/blog";
import { SectionSwitch, MAG } from "@/components/section-switch";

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

function Cover({ p, ratio }: { p: BlogPost; ratio: string }) {
  return p.thumbnail_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={p.thumbnail_url} alt={p.title} loading="lazy" style={{ width: "100%", aspectRatio: ratio, objectFit: "cover", display: "block", background: MAG.soft }} />
  ) : (
    <div style={{ width: "100%", aspectRatio: ratio, background: MAG.soft }} />
  );
}

const chip = { display: "inline-block", padding: "4px 10px", background: MAG.soft, color: MAG.accent, fontSize: 12, fontWeight: 700, borderRadius: 999 } as const;

/** 매거진 — 블로그와 같은 글 표(blog_posts)에서 `metadata.section='magazine'` 글만(2026-12-02). */
export default async function MagazineListPage() {
  const posts = await listBlogPosts("magazine");
  const [head, ...rest] = posts;

  return (
    <div>
      <section style={{ padding: "140px 24px 48px", textAlign: "center", background: `linear-gradient(135deg, ${MAG.dark}, ${MAG.mid})`, color: "#fff" }}>
        <div className="gp-inner">
          <p style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.2em", color: "#E2B47F" }}>TAEYOUNG MAGAZINE</p>
          <h1 style={{ fontSize: 40, fontWeight: 800, margin: "12px 0 0" }}>매거진</h1>
          <p style={{ marginTop: 12, fontSize: 15, opacity: 0.85 }}>목공·단열·조명 부분시공을 고르기 전에 알아두면 좋은 정보를 정리했습니다.</p>
        </div>
      </section>

      <section className="gp-section">
        <div className="gp-inner">
          <SectionSwitch current="magazine" />
          {!head ? (
            <p style={{ textAlign: "center", color: "#737373" }}>준비 중입니다. 곧 새 글로 찾아뵙겠습니다.</p>
          ) : (
            <>
              <Link href={`/magazine/${head.slug}`} className="gp-card tg-lift" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", overflow: "hidden", textDecoration: "none", color: "inherit", marginBottom: 28 }}>
                <Cover p={head} ratio="16 / 10" />
                <div style={{ padding: 28, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <span style={{ ...chip, alignSelf: "flex-start" }}>이번 호 추천</span>
                  <h2 style={{ marginTop: 14, fontSize: 24, fontWeight: 800, color: "#121212", lineHeight: 1.4 }}>{head.title}</h2>
                  {head.excerpt ? <p style={{ marginTop: 10, fontSize: 15, color: "#555", lineHeight: 1.7 }}>{head.excerpt}</p> : null}
                  <p style={{ marginTop: 14, fontSize: 13, color: "#999" }}>{fmtDate(head.display_date)}</p>
                </div>
              </Link>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
                {rest.map((p) => (
                  <Link key={p.slug} href={`/magazine/${p.slug}`} className="gp-card tg-lift" style={{ overflow: "hidden", textDecoration: "none", color: "inherit", display: "block" }}>
                    <Cover p={p} ratio="16 / 10" />
                    <div style={{ padding: 20 }}>
                      <span style={chip}>목공 정보</span>
                      <h2 style={{ marginTop: 12, fontSize: 16, fontWeight: 700, color: "#121212", lineHeight: 1.5 }}>{p.title}</h2>
                      {p.excerpt ? (
                        <p style={{ marginTop: 8, fontSize: 13, color: "#737373", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.excerpt}</p>
                      ) : null}
                      <p style={{ marginTop: 12, fontSize: 12, color: "#999" }}>{fmtDate(p.display_date)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
