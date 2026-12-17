import { computed, reactive } from 'vue'
import {
  activate as activatePending,
  balance as computeBalance,
  create as createPending,
  defaultActive,
  defaultPendings,
  mine as computeMine,
  partners as computePartners,
  pendingList as computePendingList,
  registerTransaction,
  transactionDetail as computeTransactionDetail
} from '@/services/operations'
import { readJSON, writeJSON } from '@/services/storage'
import { generateUuid } from '@/services/uuid'
import type {
  ActivePending,
  Balance,
  Operation,
  Partner,
  PendingListItem,
  PendingMap,
  TransactionDetail
} from '@/services/types'

const PENDINGS_KEY = 'Pendura.pendings'
const ACTIVE_KEY = 'Pendura.active'

function loadPendings(): PendingMap {
  const stored = readJSON<unknown>(PENDINGS_KEY, null)
  return stored !== null && typeof stored === 'object' && !Array.isArray(stored)
    ? (stored as PendingMap)
    : defaultPendings()
}

function loadActive(): ActivePending {
  const stored = readJSON<unknown>(ACTIVE_KEY, null)
  const value = stored as Partial<ActivePending> | null
  return value && typeof value.uuid === 'string' && typeof value.name === 'string' && typeof value.nick === 'string'
    ? { uuid: value.uuid, name: value.name, nick: value.nick }
    : defaultActive()
}

export const pendings = reactive<PendingMap>(loadPendings())
export const active = reactive<ActivePending>(loadActive())

export const balance = computed<Balance>(() => computeBalance(active, pendings))
export const mine = computed<Operation[]>(() => computeMine(active, pendings))
export const partners = computed<Partner[]>(() => computePartners(pendings, active))

export function pendingList(): PendingListItem[] {
  return computePendingList(pendings)
}

/** Full transaction behind a `tid` in the active pending, or `null` if unknown. */
export function operationDetail(tid: string): TransactionDetail | null {
  return computeTransactionDetail(active, pendings, tid)
}

/** Persists active and pendings with the same localStorage keys the legacy app used. */
export function persist(): void {
  writeJSON(ACTIVE_KEY, active)
  writeJSON(PENDINGS_KEY, pendings)
}

export function activate(uuid: string, nicks: PendingListItem[]): boolean {
  const result = activatePending(pendings, active, uuid, nicks)
  if (result) {
    persist()
  }
  return result
}

export function createAndActivate(name: string, nick: string): boolean {
  const uuid = generateUuid()
  if (!createPending(pendings, { uuid, name, nick })) {
    return false
  }
  activatePending(pendings, active, uuid, [])
  persist()
  return true
}

export function register(ts: string, transaction: Record<string, number>): number {
  const length = registerTransaction(pendings, active, ts, transaction)
  persist()
  return length
}
