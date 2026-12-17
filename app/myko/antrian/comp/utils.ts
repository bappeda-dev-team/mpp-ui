export function padNumber(num: number, length = 3) {
  return num.toString().padStart(length, "0")
}

export function formatDateTime(date: Date) {
  const tanggal = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
  }).format(date)

  const waktu = new Intl.DateTimeFormat("id-ID", {
    timeStyle: "medium",
    hour12: false,
  }).format(date)

  return { tanggal, waktu }
}

export function generateNomorAntrian(counter: number) {
  return padNumber(counter, 3)
}

export function generateKodeKunjungan(counter: number) {
  return `K-${padNumber(counter, 4)}`
}

export function pilihanKey(layananId: string) {
  return `${layananId}`
}

export function formatEstimasi(value?: string | number) {
  return typeof value === "number" ? `${value} menit` : value?.trim() || ""
}
