import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  nicknameKey,
  nicknameToEmail,
  normalizeNickname,
  startingRow,
  toPublic,
  validateNickname,
  validatePassword,
} from "@/lib/game/engine";
import { isLang } from "@/lib/game/catalog";
import { clientIp, rateLimit } from "@/lib/game/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(`signup:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const nickname = normalizeNickname(body?.nickname);
  const password = typeof body?.password === "string" ? body.password : "";
  const language = isLang(body?.language) ? body.language : "en";

  const nickErr = validateNickname(nickname);
  if (nickErr) return NextResponse.json({ error: nickErr }, { status: 400 });
  const pwErr = validatePassword(password);
  if (pwErr) return NextResponse.json({ error: pwErr }, { status: 400 });

  const admin = createAdminClient();
  const key = nicknameKey(nickname);

  const { data: existing } = await admin.from("players").select("id").eq("nickname_key", key).maybeSingle();
  if (existing) return NextResponse.json({ error: "nickname_taken" }, { status: 409 });

  const email = nicknameToEmail(nickname);
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nickname },
  });

  if (createError || !created?.user) {
    if (/already|exists|duplicate/i.test(createError?.message ?? "")) {
      return NextResponse.json({ error: "nickname_taken" }, { status: 409 });
    }
    console.log("[v0] signup createUser failed", createError?.status, createError?.message);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    console.log("[v0] signup sign-in failed", signInError.status, signInError.message);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  const row = startingRow(created.user.id, nickname, language, Date.now());
  const { error: insertError } = await supabase.from("players").insert({
    id: row.id,
    nickname,
    nickname_key: key,
    language,
    avatar: row.avatar,
    money: row.money,
    state: row.state,
  });

  if (insertError) {
    await admin.auth.admin.deleteUser(created.user.id).catch(() => {});
    await supabase.auth.signOut();
    if (insertError.code === "23505") {
      return NextResponse.json({ error: "nickname_taken" }, { status: 409 });
    }
    console.log("[v0] signup profile insert failed", insertError.code, insertError.message);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  return NextResponse.json({ player: toPublic(row) });
}
