import { eq, and, gt, desc, sql } from 'drizzle-orm'
import { getDb, isDbEnabled, schema } from '@/lib/db'

const { workspaces, memos, edits, shares, teams, teamMembers } = schema

export async function getWorkspace(userId) {
  const db = getDb()
  if (!db) return null

  const [ws] = await db.select().from(workspaces).where(eq(workspaces.userId, userId)).limit(1)
  const memoRows = await db.select().from(memos).where(eq(memos.userId, userId)).orderBy(desc(memos.savedAt)).limit(50)
  const editRows = await db.select().from(edits).where(eq(edits.userId, userId)).orderBy(desc(edits.editedAt)).limit(500)

  return {
    fundsStore: ws?.fundsStore ?? null,
    teamContext: ws?.teamContext ?? null,
    memos: memoRows.map(r => r.entry),
    edits: editRows.map(r => r.entry),
    updatedAt: ws?.updatedAt?.toISOString?.() ?? null,
  }
}

/** First `limit` entries that have an id; a repeated id keeps its last entry. */
function uniqueById(list, limit) {
  if (!Array.isArray(list)) return []
  const byId = new Map()
  for (const entry of list.slice(0, limit)) {
    if (entry?.id) byId.set(entry.id, entry)
  }
  return [...byId.values()]
}

export async function saveWorkspace(userId, { fundsStore, memos: memoList, edits: editList, teamContext }) {
  const db = getDb()
  if (!db) return false

  const values = { userId, fundsStore, updatedAt: new Date() }
  const sets = { fundsStore, updatedAt: new Date() }
  if (teamContext !== undefined) {
    values.teamContext = teamContext
    sets.teamContext = teamContext
  }

  await db
    .insert(workspaces)
    .values(values)
    .onConflictDoUpdate({
      target: workspaces.userId,
      set: sets,
    })

  // One statement per table: with the HTTP driver every statement is a request.
  const memoRows = uniqueById(memoList, 50).map(entry => (
    { id: entry.id, userId, entry, savedAt: new Date(entry.savedAt || Date.now()) }
  ))
  if (memoRows.length) {
    await db.insert(memos).values(memoRows).onConflictDoUpdate({
      target: memos.id,
      set: { entry: sql`excluded.entry`, savedAt: sql`excluded.saved_at` },
    })
  }

  const editRows = uniqueById(editList, 500).map(entry => (
    { id: entry.id, userId, entry, editedAt: new Date(entry.editedAt || Date.now()) }
  ))
  if (editRows.length) {
    await db.insert(edits).values(editRows).onConflictDoUpdate({
      target: edits.id,
      set: { entry: sql`excluded.entry`, editedAt: sql`excluded.edited_at` },
    })
  }

  return true
}

export async function upsertMemo(userId, entry) {
  const db = getDb()
  if (!db || !entry?.id) return false
  await db
    .insert(memos)
    .values({ id: entry.id, userId, entry, savedAt: new Date(entry.savedAt || Date.now()) })
    .onConflictDoUpdate({
      target: memos.id,
      set: { entry, savedAt: new Date(entry.savedAt || Date.now()) },
    })
  return true
}

export async function upsertEdit(userId, entry) {
  const db = getDb()
  if (!db || !entry?.id) return false
  await db
    .insert(edits)
    .values({ id: entry.id, userId, entry, editedAt: new Date(entry.editedAt || Date.now()) })
    .onConflictDoUpdate({
      target: edits.id,
      set: { entry, editedAt: new Date(entry.editedAt || Date.now()) },
    })
  return true
}

export async function createShareDb({ id, userId, memoData, meta, teamId, expiresAt }) {
  const db = getDb()
  if (!db) return false
  await db.insert(shares).values({
    id,
    userId: userId || null,
    teamId: teamId || null,
    memoData,
    meta,
    expiresAt,
    createdAt: new Date(),
  })
  return true
}

export async function getShareDb(id) {
  const db = getDb()
  if (!db) return null
  const [row] = await db
    .select()
    .from(shares)
    .where(and(eq(shares.id, id), gt(shares.expiresAt, new Date())))
    .limit(1)
  if (!row) return null
  return {
    memoData: row.memoData,
    meta: row.meta,
    userId: row.userId,
    createdAt: row.createdAt?.toISOString?.(),
  }
}

export async function updateShareOutcomeDb(id, { outcome, reviewerName, note }) {
  const db = getDb()
  if (!db) return null
  const [row] = await db
    .select()
    .from(shares)
    .where(and(eq(shares.id, id), gt(shares.expiresAt, new Date())))
    .limit(1)
  if (!row) return null

  const meta = {
    ...row.meta,
    outcome,
    reviewerName: reviewerName || null,
    outcomeNote: note || null,
    outcomeAt: new Date().toISOString(),
  }

  await db.update(shares).set({ meta }).where(eq(shares.id, id))

  if (row.userId && row.meta?.memoId) {
    const entry = {
      id: `${row.meta.memoId}_share_outcome_${Date.now()}`,
      memoId: row.meta.memoId,
      companyName: row.meta.companyName || row.memoData?.COMPANY_NAME,
      fundName: row.meta.fundName,
      trackingId: 'guest',
      fieldName: '_outcome',
      originalValue: null,
      newValue: outcome,
      source: 'share',
      shareId: id,
      reviewerName: reviewerName || null,
      editedAt: new Date().toISOString(),
      section: 'outcome',
      isThesisEdit: false,
      delta: 0,
    }
    await upsertEdit(row.userId, entry)
  }

  return { memoData: row.memoData, meta }
}

export async function listTeamSharesDb(teamId) {
  const db = getDb()
  if (!db) return []
  const rows = await db
    .select()
    .from(shares)
    .where(and(eq(shares.teamId, teamId), gt(shares.expiresAt, new Date())))
    .orderBy(desc(shares.createdAt))
    .limit(200)
  return rows.map(r => ({
    id: r.id,
    companyName: r.meta?.companyName,
    fundName: r.meta?.fundName,
    outcome: r.meta?.outcome,
    allowOutcome: r.meta?.allowOutcome,
    reviewerName: r.meta?.reviewerName,
    outcomeAt: r.meta?.outcomeAt,
    createdAt: r.createdAt?.toISOString?.(),
  }))
}

export async function createTeamDb({ teamId, name, inviteCode, ownerId }) {
  const db = getDb()
  if (!db) return null
  await db.insert(teams).values({
    id: teamId,
    name,
    inviteCode,
    ownerId,
    createdAt: new Date(),
  })
  await db.insert(teamMembers).values({
    teamId,
    userId: ownerId,
    joinedAt: new Date(),
  })
  return { teamId, name, inviteCode }
}

export async function joinTeamDb(inviteCode, userId, memberName) {
  const db = getDb()
  if (!db) return null
  const code = inviteCode?.trim().toLowerCase()
  const [team] = await db.select().from(teams).where(eq(teams.inviteCode, code)).limit(1)
  if (!team) return null
  await db
    .insert(teamMembers)
    .values({ teamId: team.id, userId, memberName: memberName || null, joinedAt: new Date() })
    .onConflictDoNothing()
  return { teamId: team.id, name: team.name, inviteCode: team.inviteCode }
}

export async function getTeamDb(teamId) {
  const db = getDb()
  if (!db) return null
  const [team] = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1)
  return team || null
}

export async function isTeamMemberDb(userId, teamId) {
  if (!userId || !teamId) return false
  const db = getDb()
  if (!db) return false
  const [row] = await db
    .select()
    .from(teamMembers)
    .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)))
    .limit(1)
  return Boolean(row)
}

export async function getTeamMemberCount(teamId) {
  const db = getDb()
  if (!db || !teamId) return 0
  const [row] = await db
    .select({ count: sql`count(*)::int` })
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId))
  return row?.count ?? 0
}

export { isDbEnabled }
