import Link from "next/link";
import type { PostSection } from "@/lib/blog";

/** 매거진 색 — 블로그(파랑 현장 기록)와 한눈에 갈리게 나무색 계열(2026-12-02). */
export const MAG = { dark: "#2A1F16", mid: "#4A3423", accent: "#A8692B", soft: "#F6EEE4" };

/** 블로그(현장 기록) ↔ 매거진(목공 정보) 구분 띠 — 두 목록 맨 위에 같이 둔다(2026-12-02 kk 「구분을 잘 지어놔야지」). */
const TABS: { key: PostSection; href: string; name: string; desc: string; color: string }[] = [
  { key: "blog", href: "/blog", name: "블로그", desc: "직접 시공한 현장 기록", color: "#1B5BD8" },
  { key: "magazine", href: "/magazine", name: "매거진", desc: "시공 전에 알아둘 목공 정보", color: MAG.accent },
];

export function SectionSwitch({ current }: { current: PostSection }) {
  return (
    <nav aria-label="블로그·매거진 전환" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, maxWidth: 640, margin: "0 auto 32px" }}>
      {TABS.map((t) => {
        const on = t.key === current;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={on ? "page" : undefined}
            style={{
              display: "block", padding: "14px 16px", minHeight: 44, borderRadius: 12, textDecoration: "none",
              border: `2px solid ${on ? t.color : "#e5e5e5"}`, background: on ? t.color : "#fff", color: on ? "#fff" : "#121212",
            }}
          >
            <span style={{ display: "block", fontSize: 16, fontWeight: 800 }}>{t.name}</span>
            <span style={{ display: "block", marginTop: 2, fontSize: 13, opacity: on ? 0.9 : 0.65 }}>{t.desc}</span>
          </Link>
        );
      })}
    </nav>
  );
}
