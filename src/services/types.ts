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
