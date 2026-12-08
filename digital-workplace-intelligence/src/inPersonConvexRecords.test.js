import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

function fakeContext(userId = null) {
  const tables = new Map()
  let nextId = 0
  const rows = (table) => [...tables.values()].filter((row) => row._table === table)
  const db = {
    get: async (id) => tables.get(id) ?? null,
    insert: async (table, fields) => {
      const id = `${table}:${++nextId}`
      tables.set(id, { ...fields, _id: id, _table: table })
      return id
    },
    query: (table) => ({
      withIndex: (_name, build) => {
        const conditions = []
        const selector = { eq(field, value) { conditions.push([field, value]); return this } }
        build(selector)
        const matches = () => rows(table).filter((row) => conditions.every(([field, value]) => row[field] === value))
        return {
          unique: async () => { const found = matches(); assert.ok(found.length <= 1); return found[0] ?? null },
          first: async () => matches()[0] ?? null,
          take: async (limit) => matches().slice(0, limit),
        }
      },
    }),
  }
  const ctx = {
    db,
    auth: { getUserIdentity: async () => userId ? { subject: `session:${userId}` } : null },
    runQuery: async (_reference, args) => 'sessionId' in args ? { userId } : `synthetic-${userId}`,
  }
  return { ctx, tables, asUser: (id) => ({ ...ctx, auth: { getUserIdentity: async () => id ? { subject: `session:${id}` } : null }, runQuery: async (_reference, args) => 'sessionId' in args ? { userId: id } : `synthetic-${id}` }) }
}

test('Convex synthetic records persist with provenance, reject other owners, and stage only cue-bound actions', async () => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { createSyntheticCase, getMySyntheticCase, readSyntheticCase, stageSyntheticAction } = await vite.ssrLoadModule('/convex/inPersonRecords.ts')
    const { ctx, tables, asUser } = fakeContext('owner')
    await assert.rejects(createSyntheticCase._handler(asUser(null), {}), /Unauthenticated/)
    assert.equal(tables.size, 0)

    const created = await createSyntheticCase._handler(ctx, {})
    assert.equal(created.created, true)
    assert.equal((await createSyntheticCase._handler(ctx, {})).created, false)
    assert.equal(tables.size, 4)
    const profile = await getMySyntheticCase._handler(ctx, {})
    assert.deepEqual(profile, { username: 'synthetic-owner', caseId: created.caseId })
    const record = await readSyntheticCase._handler(ctx, { caseId: created.caseId })
    assert.equal(record.status, 'persisted')
    assert.equal(record.caseRecord.sourceKind, 'fixture')
    assert.equal(record.artifact.synthetic, true)
    assert.match(record.artifact.mediaPath, /project-meridian-in-room-motion\.mp4$/)

    await assert.rejects(readSyntheticCase._handler(asUser('intruder'), { caseId: created.caseId }), /Unauthorized/)
    await assert.rejects(stageSyntheticAction._handler(asUser('intruder'), { caseId: created.caseId, cueId: 'c3', actionKind: 'followUp' }), /Unauthorized/)
    const workspace = [...tables.values()].find(({ _table }) => _table === 'workspaces')
    workspace.ownerId = 'intruder'
    await assert.rejects(readSyntheticCase._handler(ctx, { caseId: created.caseId }), /Unauthorized/)
    workspace.ownerId = 'owner'
    await assert.rejects(stageSyntheticAction._handler(ctx, { caseId: created.caseId, cueId: 'c1', actionKind: 'followUp' }), /Invalid synthetic cue/)
    assert.equal(tables.size, 4)

    const first = await stageSyntheticAction._handler(ctx, { caseId: created.caseId, cueId: 'c1', actionKind: 'caseStep' })
    assert.equal(first.created, true)
    assert.equal((await stageSyntheticAction._handler(ctx, { caseId: created.caseId, cueId: 'c1', actionKind: 'caseStep' })).created, false)
    const second = await stageSyntheticAction._handler(ctx, { caseId: created.caseId, cueId: 'c3', actionKind: 'followUp' })
    assert.equal(second.created, true)
    const after = await readSyntheticCase._handler(ctx, { caseId: created.caseId })
    assert.deepEqual(after.stagedActions.map(({ cueId, actionKind }) => [cueId, actionKind]), [['c1', 'caseStep'], ['c3', 'followUp']])
    assert.ok(after.stagedActions.every(({ sourceKind, status }) => sourceKind === 'fixture' && status === 'staged'))
    assert.equal([...tables.values()].filter(({ _table }) => _table === 'auditEvents').length, 3)
  } finally {
    await vite.close()
  }
})
