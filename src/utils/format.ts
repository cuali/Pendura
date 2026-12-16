const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Formats an amount in BRL, replacing the Angular `currency` filter. */
export const formatCurrency = (value: number): string => currencyFormatter.format(value)

const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'medium' })

/** Formats an ISO-like timestamp, replacing the Angular `date:'medium'` filter. */
export const formatDateTime = (value: string): string => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date)
}

/**
 * Local timestamp in `yyyy-MM-ddTHH:mm:ss.sss` format, matching the string the
 * legacy app produced with `$filter('date')(new Date(), "yyyy-MM-ddTHH:mm:ss.sss")`.
 */
export const toLocalTimestamp = (date: Date): string => {
  const pad = (value: number, length = 2): string => String(value).padStart(length, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `.${pad(date.getMilliseconds(), 3)}`
  )
}
