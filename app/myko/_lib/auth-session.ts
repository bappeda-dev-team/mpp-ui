"use client"

import { useSyncExternalStore } from "react"
import type { UserAccount } from "@/app/myko/antrian/comp/types"

const STORAGE_KEY = "mpp.user-account"
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedAccount: UserAccount | null = null
let hasCache = false

function parseAccount(raw: string | null): UserAccount | null {
  if (raw === null) return null

  try {
    const value = JSON.parse(raw) as Partial<UserAccount>
    if (
      typeof value.nama === "string" &&
      typeof value.alamat === "string" &&
      typeof value.tempatLahir === "string" &&
      typeof value.tanggalLahir === "string" &&
      typeof value.email === "string" &&
      typeof value.noTelp === "string" &&
      (value.jenisKelamin === "laki-laki" || value.jenisKelamin === "perempuan")
    ) {
      return value as UserAccount
    }
  } catch {
    return null
  }
  return null
}

function emit() {
  listeners.forEach((listener) => listener())
}

export function saveAccount(account: UserAccount) {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(account))
  } catch {
    return
  }
  hasCache = false
  emit()
}

export function clearAccount() {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    return
  }
  hasCache = false
  emit()
}

export function getAccountSnapshot(): UserAccount | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (hasCache && raw === cachedRaw) return cachedAccount
    cachedRaw = raw
    cachedAccount = parseAccount(raw)
    hasCache = true
    return cachedAccount
  } catch {
    return null
  }
}

export function getServerAccountSnapshot(): UserAccount | null {
  return null
}

export function subscribeAccount(listener: () => void) {
  if (typeof window === "undefined") return () => {}

  listeners.add(listener)

  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY) return
    hasCache = false
    listener()
  }

  window.addEventListener("storage", handleStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", handleStorage)
  }
}

export function useAccount(): UserAccount | null {
  return useSyncExternalStore(
    subscribeAccount,
    getAccountSnapshot,
    getServerAccountSnapshot,
  )
}
