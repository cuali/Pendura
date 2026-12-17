import type {
  ActivePending,
  Balance,
  NewPending,
  Operation,
  Partner,
  PartnerAmount,
  PendingListItem,
  PendingMap,
  TransactionDetail
} from './types'

const FAKE_UUID = 'FEED-BABE-CAFE-FACE-DEAD-BEEF'

/**
 * Seed data kept from the legacy app so the first run still shows a demo group.
 * A fresh object is returned on every call.
 */
export const defaultPendings = (): PendingMap => ({
  [FAKE_UUID]: {
    name: 'Pendura',
    partners: [
      { nick: 'Oubli', tick: 1 },
      { nick: 'Amnésia', tick: 0 }
    ],
    operations: [
      {
        ts: '2015-01-28T19:12:25.123',
        tid: 'Oubli¦1',
        from: 'Oubli',
        to: 'Pendura',
        amount: 1234
      },
      {
        ts: '2015-01-28T19:12:25.123',
        tid: 'Oubli¦1',
        from: 'Pendura',
        to: 'Amnésia',
        amount: 1234
      }
    ]
  }
})

export const defaultActive = (): ActivePending => ({
  uuid: FAKE_UUID,
  name: 'Pendura',
  nick: 'você'
})

const compareStrings = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

/**
 * Groups consecutive operations by the extracted key and sums their amounts.
 *
 * The legacy implementation sorted with a boolean comparator, which relied on
 * engine-specific coercion. This keeps the same grouping intent with a real
 * numeric comparator and does not mutate the input array.
 */
export function sumup(operations: Operation[], extract: (operation: Operation) => string): PartnerAmount[] {
  const sorted = [...operations].sort((a, b) => compareStrings(extract(a), extract(b)))
  const partners: PartnerAmount[] = []
  let value = 0
  let nick = ''

  for (const operation of sorted) {
    if (extract(operation) === nick) {
      value += operation.amount
    } else {
      partners.push({ nick, amount: value })
      nick = extract(operation)
      value = operation.amount
    }
  }
  partners.push({ nick, amount: value })
  partners.shift() // remove the initial empty entry

  return partners
}

/** Nets the creditor and debitor amounts per nick. */
export function merge(creditors: PartnerAmount[], debitors: PartnerAmount[]): PartnerAmount[] {
  const keys = [...creditors.map(entry => entry.nick), ...debitors.map(entry => entry.nick)]
  keys.sort(compareStrings)
  for (let i = keys.length - 1; i > 0; ) {
    if (keys[i] === keys[i - 1]) {
      keys.splice(i - 1, 1)
    } else {
      i--
    }
  }

  const amountOf = (entries: PartnerAmount[]): number => (entries.length > 0 ? entries[0].amount : 0)

  return keys.map(key => {
    const credit = creditors.filter(entry => entry.nick === key)
    const debit = debitors.filter(entry => entry.nick === key)
    return { nick: key, amount: amountOf(credit) - amountOf(debit) }
  })
}

/** Builds an operation, swapping creditor/debitor and flipping the sign when negative. */
export function makeOperation(
  tid: string,
  ts: string,
  creditor: string,
  amount: number,
  debitor: string
): Operation {
  return amount > 0
    ? { ts, tid, from: creditor, amount, to: debitor }
    : { ts, tid, from: debitor, amount: -amount, to: creditor }
}

/** Balance of the active user in the active pending. */
export function balance(active: ActivePending, pendings: PendingMap): Balance {
  const pending = pendings[active.uuid]
  if (!pending) {
    return { leftover: 0, participants: [] }
  }

  const localName = active.nick.toLowerCase()
  const creditors = sumup(pending.operations, operation => operation.from)
  const debitors = sumup(pending.operations, operation => operation.to)
  const leftovers = merge(creditors, debitors)

  const ownEntries = leftovers.filter(partner => partner.nick.toLowerCase() === localName)
  const leftover = ownEntries.length > 0 ? ownEntries[0].amount : 0
  const participants =
    leftover === 0
      ? []
      : leftover < 0
        ? leftovers.filter(partner => partner.amount > 0)
        : leftovers.filter(partner => partner.amount < 0)

  participants.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))

  return { leftover, participants }
}

/**
 * Operations of the active user, with the counterpart nick expanded.
 *
 * The legacy boolean comparator effectively sorted newest first in V8; the
 * intent is kept with an explicit descending sort on the timestamp.
 */
export function mine(active: ActivePending, pendings: PendingMap): Operation[] {
  const pending = pendings[active.uuid]
  if (!pending) {
    return []
  }

  const localName = active.nick.toLowerCase()
  const pendingOperations = pending.operations

  const credits = pendingOperations
    .filter(operation => operation.from.toLowerCase() === localName)
    .map(operation => {
      const to: string[] = []
      pendingOperations.forEach(other => {
        if (operation.tid === other.tid && other.from === pending.name) {
          to.push(other.to)
        }
      })
      return makeOperation(operation.tid, operation.ts, operation.from, operation.amount, to.join(', '))
    })

  const debits = pendingOperations
    .filter(operation => operation.to.toLowerCase() === localName)
    .map(operation => {
      const from: string[] = []
      pendingOperations.forEach(other => {
        if (operation.tid === other.tid && other.to === pending.name) {
          from.push(other.from)
        }
      })
      return makeOperation(operation.tid, operation.ts, from.join(', '), operation.amount, operation.to)
    })

  return credits.concat(debits).sort((a, b) => compareStrings(b.ts, a.ts))
}

/**
 * Full transaction behind a `tid`: every raw operation sharing it in the
 * active pending, in stored order. Returns `null` when the pending is
 * missing or no operation matches (the not-found case).
 *
 * The balancing row is the one landing on the pending name and the shares
 * are the per-partner rows leaving it; with swapped/negative amounts those
 * roles follow the same `from`/`to` definitions.
 */
export function transactionDetail(
  active: ActivePending,
  pendings: PendingMap,
  tid: string
): TransactionDetail | null {
  const pending = pendings[active.uuid]
  if (!pending || !tid) {
    return null
  }

  const operations = pending.operations.filter(operation => operation.tid === tid)
  if (operations.length === 0) {
    return null
  }

  const balancing = operations.find(operation => operation.to === pending.name) ?? null
  const shares = operations.filter(operation => operation.from === pending.name)
  const total = balancing?.amount ?? shares.reduce((sum, operation) => sum + operation.amount, 0)
  const author = balancing?.from ?? tid.split('¦')[0] ?? ''

  return { tid, ts: operations[0].ts, operations, balancing, shares, total, author }
}

/** Joins the active user to a pending (or switches to an already joined one). */
export function activate(
  pendings: PendingMap,
  active: ActivePending,
  uuid: string,
  nicks: PendingListItem[]
): boolean {
  const pending = pendings[uuid]
  if (!pending) {
    return false
  }

  if (pending.selfie === undefined) {
    const nick = nicks.find(entry => entry.uuid === uuid)?.nick
    if (!nick) {
      return false
    }
    const localName = nick.toLowerCase()
    const existing = pending.partners.filter(partner => partner.nick.toLowerCase() === localName)
    if (existing.length > 0 || localName === pending.name.toLowerCase()) {
      return false
    }
    pending.selfie = { nick, tick: 0 }
  }

  active.nick = pending.selfie.nick
  active.uuid = uuid
  active.name = pending.name
  return true
}

/** Creates a new pending. The caller is responsible for generating the uuid. */
export function create(pendings: PendingMap, pending: NewPending): boolean {
  if (pendings[pending.uuid]) {
    return false
  }
  if (pending.name === '' || pending.nick === '') {
    return false
  }
  if (pending.name.toLowerCase() === pending.nick.toLowerCase()) {
    return false
  }
  pendings[pending.uuid] = {
    name: pending.name,
    selfie: { nick: pending.nick, tick: 0 },
    partners: [],
    operations: []
  }
  return true
}

export function partners(pendings: PendingMap, active: ActivePending): Partner[] {
  return pendings[active.uuid]?.partners ?? []
}

/** List of pendings for the settings view. */
export function pendingList(pendings: PendingMap): PendingListItem[] {
  return Object.entries(pendings).map(([uuid, pending]) => {
    const selfie = pending.selfie
    const join = selfie !== undefined
    const nick = selfie ? selfie.nick : ''
    const tip = join ? '' : '≠ ' + [...pending.partners.map(partner => partner.nick), pending.name].join(', ')
    return { uuid, name: pending.name, join, nick, tip }
  })
}

/**
 * Registers a transaction: one operation per partner value plus a balancing
 * operation for the active user. Values are in currency units and stored in
 * cents. Returns the number of operations of the pending afterwards.
 */
export function registerTransaction(
  pendings: PendingMap,
  active: ActivePending,
  ts: string,
  transaction: Record<string, number | string | null | undefined>
): number {
  const pending = pendings[active.uuid]
  const selfie = pending?.selfie
  if (!pending || !selfie) {
    return 0
  }

  const tid = selfie.nick + '¦' + ++selfie.tick
  const operations: Operation[] = []
  let sum = 0

  for (const [partner, rawValue] of Object.entries(transaction)) {
    const value = Number(rawValue)
    if (!Number.isFinite(value)) {
      continue
    }
    const amount = Number((100 * value).toFixed(0))
    operations.push(makeOperation(tid, ts, pending.name, amount, partner))
    sum += amount
  }
  operations.push(makeOperation(tid, ts, selfie.nick, sum, pending.name))

  // The legacy app unshifted each operation one by one, so the balancing
  // operation ends up at the top of the list. Keep that order.
  for (const operation of operations) {
    pending.operations.unshift(operation)
  }

  return pending.operations.length
}
