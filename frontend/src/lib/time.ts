const BEIJING_TIME_ZONE = 'Asia/Shanghai'

function normalizeApiDate(value: string | number | Date): string | number | Date {
    if (typeof value !== 'string') return value
    const text = value.trim()
    if (!text) return text

    // Backend datetimes are stored as UTC but often serialized without timezone.
    if (/^\d{4}-\d{2}-\d{2}T/.test(text) && !/(Z|[+-]\d{2}:?\d{2})$/.test(text)) {
        return `${text}Z`
    }
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(text) && !/(Z|[+-]\d{2}:?\d{2})$/.test(text)) {
        return `${text.replace(' ', 'T')}Z`
    }
    return text
}

export function toBeijingDate(value: string | number | Date): Date {
    return new Date(normalizeApiDate(value))
}

export function formatBeijingDate(value: string | number | Date) {
    return new Intl.DateTimeFormat('zh-CN', {
        timeZone: BEIJING_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(toBeijingDate(value))
}

export function formatBeijingDateTime(value: string | number | Date) {
    return new Intl.DateTimeFormat('zh-CN', {
        timeZone: BEIJING_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).format(toBeijingDate(value))
}

export function formatBeijingTime(value: string | number | Date) {
    return new Intl.DateTimeFormat('zh-CN', {
        timeZone: BEIJING_TIME_ZONE,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).format(toBeijingDate(value))
}

export function todayBeijingDateKey() {
    return formatBeijingDate(new Date()).replace(/\//g, '-')
}

export function daysSinceBeijingDate(dateText: string) {
    if (!dateText) return 0
    const [year, month, day] = dateText.split(/[-/]/).map(Number)
    if (!year || !month || !day) return 0
    const start = Date.UTC(year, month - 1, day)
    const [todayYear, todayMonth, todayDay] = todayBeijingDateKey().split('-').map(Number)
    const today = Date.UTC(todayYear, todayMonth - 1, todayDay)
    return Math.max(1, Math.floor((today - start) / 86400000) + 1)
}
