import type { SupabaseClient } from "@supabase/supabase-js";
import { EngineRow, rowFromRecord, settle, toPublic } from "./engine";
import type { HouseListing, PublicPlayer } from "./types";

export async function loadRow(supabase: SupabaseClient, userId: string): Promise<EngineRow | null> {
  const { data, error } = await supabase.from("players").select("*").eq("id", userId).maybeSingle();
  if (error) {
    console.log("[v0] loadRow failed", error.code, error.message);
    return null;
  }
  if (!data) return null;
  const settled = settle(rowFromRecord(data), Date.now());
  await persistRow(supabase, settled);
  return settled;
}

export async function persistRow(supabase: SupabaseClient, row: EngineRow) {
  const { error } = await supabase
    .from("players")
    .update({
      money: row.money,
      state: row.state,
      avatar: row.avatar,
      language: row.language,
      lot_id: row.lot_id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", row.id);
  if (error) console.log("[v0] persistRow failed", error.code, error.message);
}

export async function listHomes(supabase: SupabaseClient): Promise<HouseListing[]> {
  const { data, error } = await supabase
    .from("homes")
    .select("lot_id, owner_id, nickname, kind, size_sqm, design, interior");
  if (error || !data) return [];
  return data as HouseListing[];
}

export async function claimLot(supabase: SupabaseClient, row: EngineRow): Promise<string | null> {
  const home = row.state.home;
  if (!home) return null;
  const { error } = await supabase.from("homes").insert({
    lot_id: home.lotId,
    owner_id: row.id,
    nickname: row.nickname,
    kind: home.kind,
    size_sqm: home.sizeSqm,
    design: home.design,
    interior: home.interior,
  });
  if (error) {
    if (error.code === "23505") return "lot_taken";
    return "lot_failed";
  }
  return null;
}

export async function releaseOtherLots(supabase: SupabaseClient, row: EngineRow) {
  const keep = row.state.home?.lotId;
  const query = supabase.from("homes").delete().eq("owner_id", row.id);
  if (typeof keep === "number") await query.neq("lot_id", keep);
  else await query;
}

export function stateResponse(row: EngineRow, homes: HouseListing[]) {
  const player: PublicPlayer = toPublic(row);
  return { player, homes };
}
