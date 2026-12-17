import { describe, expect, it } from 'vitest'
import {
  activate,
  balance,
  create,
  defaultActive,
  defaultPendings,
  makeOperation,
  merge,
  mine,
  pendingList,
  registerTransaction,
  sumup,
  transactionDetail
} from './operations'
import type { ActivePending, Operation, PendingMap } from './types'

const TS = '2026-01-01T00:00:00.000'

const operation = (
  from: string,
  to: string,
  amount: number,
  tid = 'T1',
  ts = TS
): Operation => ({ from, to, amount, tid, ts })

const pendingMap = (operations: Operation[]): PendingMap => ({
  'group-1': {
    name: 'Pendura',
    selfie: { nick: 'Alain', tick: 0 },
    partners: [
      { nick: 'Oubli', tick: 0 },
      { nick: 'Amnésia', tick: 0 }
    ],
    operations
  }
})

const activeAs = (nick: string): ActivePending => ({ uuid: 'group-1', name: 'Pendura', nick })

describe('defaults', () => {
  it('returns fresh seed data on every call', () => {
    const first = defaultPendings()
    const second = defaultPendings()
    expect(first).toEqual(second)
    expect(first).not.toBe(second)
  })

  it('starts as "você" in the demo group', () => {
    expect(defaultActive()).toEqual({ uuid: 'FEED-BABE-CAFE-FACE-DEAD-BEEF', name: 'Pendura', nick: 'você' })
  })
})

describe('sumup', () => {
  it('groups by key, sums amounts and sorts without mutating the input', () => {
    const operations = [
      operation('Oubli', 'A', 100),
      operation('Pendura', 'A', 50),
      operation('Oubli', 'A', 25)
    ]

    expect(sumup(operations, entry => entry.from)).toEqual([
      { nick: 'Oubli', amount: 125 },
      { nick: 'Pendura', amount: 50 }
    ])
    expect(operations.map(entry => entry.from)).toEqual(['Oubli', 'Pendura', 'Oubli'])
  })

  it('returns an empty list for no operations', () => {
    expect(sumup([], entry => entry.from)).toEqual([])
  })
})

describe('merge', () => {
  it('nets creditors and debitors per nick', () => {
    expect(
      merge(
        [
          { nick: 'A', amount: 100 },
          { nick: 'B', amount: 50 }
        ],
        [
          { nick: 'A', amount: 30 },
          { nick: 'C', amount: 10 }
        ]
      )
    ).toEqual([
      { nick: 'A', amount: 70 },
      { nick: 'B', amount: 50 },
      { nick: 'C', amount: -10 }
    ])
  })
})

describe('makeOperation', () => {
  it('keeps creditor/debitor for positive amounts', () => {
    expect(makeOperation('T', TS, 'Pendura', 1234, 'Oubli')).toEqual({
      ts: TS,
      tid: 'T',
      from: 'Pendura',
      amount: 1234,
      to: 'Oubli'
    })
  })

  it('swaps creditor/debitor and flips the sign for negative amounts', () => {
    expect(makeOperation('T', TS, 'Pendura', -100, 'Oubli')).toEqual({
      ts: TS,
      tid: 'T',
      from: 'Oubli',
      amount: 100,
      to: 'Pendura'
    })
  })
})

describe('balance', () => {
  const operations = [operation('Oubli', 'Pendura', 1234), operation('Pendura', 'Amnésia', 1234)]

  it('lists the partners to pay when the active user is a creditor', () => {
    expect(balance(activeAs('Oubli'), pendingMap(operations))).toEqual({
      leftover: 1234,
      participants: [{ nick: 'Amnésia', amount: -1234 }]
    })
  })

  it('lists the partners to receive when the active user is a debtor', () => {
    expect(balance(activeAs('Amnésia'), pendingMap(operations))).toEqual({
      leftover: -1234,
      participants: [{ nick: 'Oubli', amount: 1234 }]
    })
  })

  it('returns an empty balance for an unknown participant or group', () => {
    expect(balance(activeAs('Zé'), pendingMap(operations))).toEqual({ leftover: 0, participants: [] })
    expect(balance({ uuid: 'missing', name: 'X', nick: 'Zé' }, pendingMap(operations))).toEqual({
      leftover: 0,
      participants: []
    })
  })
})

describe('mine', () => {
  it('expands the counterpart nick of each operation', () => {
    const operations = [operation('Oubli', 'Pendura', 1234), operation('Pendura', 'Amnésia', 1234)]

    expect(mine(activeAs('Pendura'), pendingMap(operations))).toEqual([
      operation('Pendura', 'Amnésia', 1234),
      operation('Oubli', 'Pendura', 1234)
    ])
  })

  it('sorts newest first using a real comparator', () => {
    const operations = [
      operation('Pendura', 'Oubli', 100, 'T1', '2026-01-01T10:00:00.000'),
      operation('Pendura', 'Oubli', 200, 'T2', '2026-01-02T10:00:00.000')
    ]

    expect(mine(activeAs('Pendura'), pendingMap(operations)).map(entry => entry.amount)).toEqual([200, 100])
  })
})

describe('registerTransaction', () => {
  it('registers one operation per partner plus the balancing operation', () => {
    const pendings = pendingMap([])
    const length = registerTransaction(pendings, activeAs('Alain'), 'T', { Oubli: 12.34, Amnésia: 5 })

    expect(length).toBe(3)
    expect(pendings['group-1'].selfie).toEqual({ nick: 'Alain', tick: 1 })
    expect(pendings['group-1'].operations).toEqual([
      { ts: 'T', tid: 'Alain¦1', from: 'Alain', amount: 1734, to: 'Pendura' },
      { ts: 'T', tid: 'Alain¦1', from: 'Pendura', amount: 500, to: 'Amnésia' },
      { ts: 'T', tid: 'Alain¦1', from: 'Pendura', amount: 1234, to: 'Oubli' }
    ])
  })

  it('handles negative amounts by swapping the operation sides', () => {
    const pendings = pendingMap([])
    registerTransaction(pendings, activeAs('Alain'), 'T', { Oubli: -1 })

    expect(pendings['group-1'].operations).toEqual([
      { ts: 'T', tid: 'Alain¦1', from: 'Pendura', amount: 100, to: 'Alain' },
      { ts: 'T', tid: 'Alain¦1', from: 'Oubli', amount: 100, to: 'Pendura' }
    ])
  })

  it('ignores non numeric values', () => {
    const pendings = pendingMap([])
    const length = registerTransaction(pendings, activeAs('Alain'), 'T', { Oubli: 'abc' })

    expect(length).toBe(1)
    // A zero sum keeps the legacy operation shape (debitor side, -0 amount).
    expect(pendings['group-1'].operations[0]).toEqual({
      ts: 'T',
      tid: 'Alain¦1',
      from: 'Pendura',
      amount: -0,
      to: 'Alain'
    })
  })
})

describe('transactionDetail', () => {
  it('returns the balancing row, shares, total and author of a multi-partner transaction', () => {
    const pendings = pendingMap([])
    registerTransaction(pendings, activeAs('Alain'), TS, { Oubli: 12.34, Amnésia: 5 })

    expect(transactionDetail(activeAs('Alain'), pendings, 'Alain¦1')).toEqual({
      tid: 'Alain¦1',
      ts: TS,
      operations: [
        { ts: TS, tid: 'Alain¦1', from: 'Alain', amount: 1734, to: 'Pendura' },
        { ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 500, to: 'Amnésia' },
        { ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 1234, to: 'Oubli' }
      ],
      balancing: { ts: TS, tid: 'Alain¦1', from: 'Alain', amount: 1734, to: 'Pendura' },
      shares: [
        { ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 500, to: 'Amnésia' },
        { ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 1234, to: 'Oubli' }
      ],
      total: 1734,
      author: 'Alain'
    })
  })

  it('keeps the balancing/shares definitions for a negative (swapped) transaction', () => {
    const pendings = pendingMap([])
    registerTransaction(pendings, activeAs('Alain'), TS, { Oubli: -1 })

    expect(transactionDetail(activeAs('Alain'), pendings, 'Alain¦1')).toEqual({
      tid: 'Alain¦1',
      ts: TS,
      operations: [
        { ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 100, to: 'Alain' },
        { ts: TS, tid: 'Alain¦1', from: 'Oubli', amount: 100, to: 'Pendura' }
      ],
      balancing: { ts: TS, tid: 'Alain¦1', from: 'Oubli', amount: 100, to: 'Pendura' },
      shares: [{ ts: TS, tid: 'Alain¦1', from: 'Pendura', amount: 100, to: 'Alain' }],
      total: 100,
      author: 'Oubli'
    })
  })

  it('returns null for an unknown tid, an empty tid and a missing pending', () => {
    const pendings = pendingMap([operation('Oubli', 'Pendura', 1234, 'Oubli¦1')])

    expect(transactionDetail(activeAs('Alain'), pendings, 'unknown¦9')).toBeNull()
    expect(transactionDetail(activeAs('Alain'), pendings, '')).toBeNull()
    expect(transactionDetail({ uuid: 'missing', name: 'X', nick: 'Zé' }, pendings, 'Oubli¦1')).toBeNull()
  })

  it('only returns the operations sharing the tid and does not mutate the pendings', () => {
    const pendings = pendingMap([
      operation('Oubli', 'Pendura', 1234, 'Oubli¦1'),
      operation('Pendura', 'Amnésia', 1234, 'Oubli¦1'),
      operation('Alain', 'Pendura', 50, 'Alain¦1')
    ])
    const snapshot = JSON.parse(JSON.stringify(pendings)) as PendingMap

    const detail = transactionDetail(activeAs('Alain'), pendings, 'Oubli¦1')

    expect(detail?.operations).toEqual([
      operation('Oubli', 'Pendura', 1234, 'Oubli¦1'),
      operation('Pendura', 'Amnésia', 1234, 'Oubli¦1')
    ])
    expect(detail?.total).toBe(1234)
    expect(detail?.author).toBe('Oubli')
    expect(pendings).toEqual(snapshot)
  })
})

describe('create and activate', () => {
  it('rejects invalid new pendings', () => {
    const pendings = pendingMap([])
    expect(create(pendings, { uuid: 'new', name: '', nick: 'Alain' })).toBe(false)
    expect(create(pendings, { uuid: 'new', name: 'Pendura', nick: '' })).toBe(false)
    expect(create(pendings, { uuid: 'new', name: 'Pendura', nick: 'pendura' })).toBe(false)
    expect(create(pendings, { uuid: 'group-1', name: 'Outra', nick: 'Alain' })).toBe(false)
    expect(create(pendings, { uuid: 'new', name: 'Outra', nick: 'Alain' })).toBe(true)
    expect(pendings['new'].selfie).toEqual({ nick: 'Alain', tick: 0 })
  })

  it('validates the nick when joining a pending', () => {
    const pendings: PendingMap = {
      'group-1': {
        name: 'Pendura',
        partners: [{ nick: 'Oubli', tick: 0 }],
        operations: []
      }
    }
    const active = activeAs('você')
    const list = pendingList(pendings)

    expect(activate(pendings, active, 'group-1', [{ ...list[0], nick: 'Pendura' }])).toBe(false)
    expect(activate(pendings, active, 'group-1', [{ ...list[0], nick: 'oubli' }])).toBe(false)
    expect(activate(pendings, active, 'group-1', [{ ...list[0], nick: 'Alain' }])).toBe(true)
    expect(pendings['group-1'].selfie).toEqual({ nick: 'Alain', tick: 0 })
    expect(active).toEqual({ uuid: 'group-1', name: 'Pendura', nick: 'Alain' })
  })

  it('switches to an already joined pending without a nick', () => {
    const pendings = pendingMap([])
    const active = activeAs('você')

    expect(activate(pendings, active, 'group-1', [])).toBe(true)
    expect(active.nick).toBe('Alain')
  })
})

describe('pendingList', () => {
  it('describes joined and not joined pendings', () => {
    const pendings = pendingMap([])
    pendings['unjoined'] = {
      name: 'Viagem',
      partners: [{ nick: 'Oubli', tick: 0 }],
      operations: []
    }

    expect(pendingList(pendings)).toEqual([
      { uuid: 'group-1', name: 'Pendura', join: true, nick: 'Alain', tip: '' },
      { uuid: 'unjoined', name: 'Viagem', join: false, nick: '', tip: '≠ Oubli, Viagem' }
    ])
  })
})
