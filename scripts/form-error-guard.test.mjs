// 문의 폼 오류 표시 가드 (2026-11-30) — 방화벽(Vercel)이 막으면 응답 본문의 error 가 글자가 아니라 묶음({code,message})이다.
// 그걸 그대로 화면에 넣으면 React 가 화면 전체를 깨뜨린다(11-19 탕감학개론 실사고). 글자일 때만 쓰고 아니면 기본 문구.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../src/", import.meta.url).pathname;
const walk = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p, out); } else if (/\.tsx?$/.test(n)) out.push(p); } return out; };
const forms = walk(root).filter((f) => !f.includes("/api/") && /api\/inquir/.test(readFileSync(f, "utf8")));

test("문의 폼이 있다", () => assert.ok(forms.length > 0));
test("응답 error 를 글자 확인 없이 화면에 넣지 않는다", () => {
  for (const f of forms) {
    const src = readFileSync(f, "utf8");
    const raw = src.match(/\b\w+\??\.error\s*(\?\?|\|\|)/g) ?? [];
    assert.deepEqual(raw, [], `${f.replace(root, "src/")}: typeof … === "string" 로 감쌀 것`);
  }
});
test("대조군: 옛 모양은 걸린다", () => {
  assert.ok(/\b\w+\??\.error\s*(\?\?|\|\|)/.test('setErrorMsg(json?.error ?? "x")'));
  assert.ok(!/\b\w+\??\.error\s*(\?\?|\|\|)/.test('setErrorMsg((typeof json?.error === "string" && json.error) || "x")'));
});
