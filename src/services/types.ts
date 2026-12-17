export interface Partner {
  nick: string
  tick: number
}

export interface Selfie {
  nick: string
  tick: number
}

export interface Operation {
  ts: string
  tid: string
  from: string
  to: string
  amount: number
}

export interface Pending {
  name: string
  selfie?: Selfie
  partners: Partner[]
  operations: Operation[]
}

export type PendingMap = Record<string, Pending>

export interface ActivePending {
  uuid: string
  name: string
  nick: string
}

export interface PendingListItem {
  uuid: string
  name: string
  join: boolean
  nick: string
  tip: string
}

export interface Balance {
  leftover: number
  participants: PartnerAmount[]
}

export interface PartnerAmount {
  nick: string
  amount: number
}

export interface NewPending {
  uuid: string
  name: string
  nick: string
}

/** Display-ready view of a full transaction: every operation sharing one `tid`. */
export interface TransactionDetail {
  tid: string
  ts: string
  /** All raw operations for the tid, in stored order. */
  operations: Operation[]
  /** The row landing on the pending name (`to === pending.name`), when present. */
  balancing: Operation | null
  /** Per-partner rows leaving the pending name (`from === pending.name`). */
  shares: Operation[]
  /** Balancing amount in cents, or the sum of the shares when there is none. */
  total: number
  author: string
}
