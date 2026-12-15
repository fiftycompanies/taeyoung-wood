/**
 * 글 가운데 상담·예약 버튼 (2026-12-15 kk 「이미지와 CTA 버튼이 전체적으로, 새로 만든 곳에도 적용되게」).
 *
 * ★왜: 생성기는 본문에 `<!-- CTA:… -->` 자리만 적는다. 공용 화면은 그 자리를 버튼으로 바꾸지만
 *   클론은 주석 그대로 흘려보내 버튼이 하나도 안 보였다. 자리를 아예 안 적은 글도 많다.
 * ★저장 본문은 안 바꾼다 — 읽어 올 때만 넣는다. 번호·예약 주소는 sites 표에서 읽어 바뀌면 따라간다.
 * ★010 번호는 절대 버튼에 안 쓴다 — sites 에 사장님 개인 번호가 들어 있는 곳이 있다(staystone).
 *   그런 곳은 아래 SITE_CTA 에 홈페이지에 공개된 대표번호를 적는다.
 *
 * 정본: site-cloner/_base/src/lib/blog-cta.ts — 클론마다 다른 것은 SITE_CTA 한 줄뿐.
 */

/** 이 사이트만의 값. phone: sites 대신 쓸 공개 대표번호 · reservation:false = 예약 주소를 안 쓴다 */
export const SITE_CTA: { phone?: string; reservation?: boolean } = {};

export type CtaRow = { phone?: string | null; cta_phone?: string | null; reservation_url?: string | null };
export type CtaTarget = { href: string; title: string; label: string; external: boolean };

const BOOKING = /^https:\/\/(?:[\w-]+\.)*(?:camfit\.co\.kr|ddnayo\.com|bookingplay\.co\.kr|booking\.naver\.com)\//i;
const PUBLIC_PHONE = /^(?:0(?!1\d)\d{8,11}|1[568]\d{6})$/;

export function ctaTarget(row: CtaRow | null | undefined, site = SITE_CTA): CtaTarget | null {
  const url = (row?.reservation_url ?? "").trim();
  if (site.reservation !== false && BOOKING.test(url)) {
    return { href: url, title: "예약 가능한 날짜를 확인해 보세요", label: "예약하기", external: true };
  }
  const shown = (site.phone ?? row?.cta_phone ?? row?.phone ?? "").trim();
  const tel = shown.replace(/\D/g, "");
  if (!PUBLIC_PHONE.test(tel)) return null;
  return { href: `tel:${tel}`, title: "궁금한 점이 있으신가요?", label: `전화 문의 ${shown}`, external: false };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 한 줄이어야 한다 — 마크다운 변환기가 줄 단위로 HTML 덩어리를 통과시킨다. 클론 CSS 에 안 기댄다. */
function box(t: CtaTarget): string {
  return (
    `<div data-blog-cta style="margin:32px 0;padding:22px 20px;border:1px solid #e2e5ea;border-radius:12px;background:#f4f5f7;text-align:center;">` +
    `<div style="margin:0 0 14px;color:#1f2937;font-size:17px;font-weight:700;line-height:1.5;">${esc(t.title)}</div>` +
    `<a href="${esc(t.href)}"${t.external ? ' target="_blank" rel="noopener noreferrer"' : ""} ` +
    `style="display:inline-block;min-height:48px;box-sizing:border-box;padding:12px 24px;border-radius:10px;background:#1f2937;color:#ffffff;font-size:16px;font-weight:700;line-height:24px;text-decoration:none;">${esc(t.label)}</a></div>`
  );
}

const MARKER = /<!--\s*CTA:[\w-]+\s*-->/gi;
const HEADING = /<h2\b|^## (?=\S)/gim;
const FAQ_TITLE = /^(?:<h2[^>]*>|## )[^\n<]{0,40}?(?:자주\s*(?:묻|하)는|FAQ|Q\s*&(?:amp;)?\s*A)/i;
const HAS_BUTTON =
  /data-blog-cta|<a\b[^>]*href="(?:tel:|sms:|https?:\/\/(?:[\w-]+\.)*(?:pf\.kakao\.com|open\.kakao\.com|booking\.naver\.com|map\.naver\.com|naver\.me|camfit\.co\.kr|ddnayo\.com|bookingplay\.co\.kr)\b)/i;
const MAX_BOXES = 2;

/**
 * 자리가 있으면 그 자리에(최대 2개), 없으면 가운데 소제목 앞에 하나.
 * 질문·답 구간 안에는 넣지 않는다 — 구조화 데이터의 마지막 답에 버튼 글자가 섞인다.
 */
export function withBlogCta(content: string, target: CtaTarget | null): string {
  if (!content || !target || HAS_BUTTON.test(content)) return content;
  const heads = [...content.matchAll(HEADING)].map((m) => m.index!);
  const faqAt = heads.findIndex((i) => FAQ_TITLE.test(content.slice(i, i + 400)));
  const faq = faqAt < 0 ? null : ([heads[faqAt], heads[faqAt + 1] ?? content.length] as const);

  let used = 0;
  const out = content.replace(MARKER, (_m, at: number) => {
    if (used >= MAX_BOXES || (faq && at > faq[0] && at < faq[1])) return "";
    used += 1;
    return `\n\n${box(target)}\n\n`;
  });
  if (used > 0) return out;
  if (heads.length < 2) return content;
  const mid = Math.floor(heads.length / 2);
  const at = heads[faqAt > 0 ? Math.min(mid, faqAt) : mid];
  return `${content.slice(0, at)}\n\n${box(target)}\n\n${content.slice(at)}`;
}
