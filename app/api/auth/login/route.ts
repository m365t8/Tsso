import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { nicknameKey, nicknameToEmail, normalizeNickname, startingRow, toPublic } from "@/lib/game/engine";
import { loadRow, persistRow } from "@/lib/game/server";
import { clientIp, rateLimit } from "@/lib/game/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(`login:${clientIp(req)}`, 12, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const nickname = normalizeNickname(body?.nickname);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!nickname || !password) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 400 });
  }

  const supabase = await createClient();
  const email = nicknameToEmail(nickname);
  const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !authData.user) {
    if (error?.status === 429) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  let row = await loadRow(supabase, authData.user.id);
  if (!row) {
    row = startingRow(authData.user.id, nickname, "en", Date.now());
    await supabase.from("players").insert({
      id: row.id,
      nickname: row.nickname,
      nickname_key: nicknameKey(nickname),
      language: row.language,
      avatar: row.avatar,
      money: row.money,
      state: row.state,
    });
    await persistRow(supabase, row);
  }

  return NextResponse.json({ player: toPublic(row) });
}
