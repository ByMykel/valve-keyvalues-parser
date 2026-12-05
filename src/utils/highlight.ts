// Tiny regex-based highlighters. Output is HTML; input is escaped first.
// Skipped for very large outputs to keep typing responsive.
const MAX_HIGHLIGHT_LENGTH = 200_000

function escapeHtml(text: string): string {
    return text.replace(
        /[&<>]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string
    )
}

export function highlightJson(text: string): string {
    const escaped = escapeHtml(text)
    if (text.length > MAX_HIGHLIGHT_LENGTH) return escaped

    return escaped.replace(
        /("(?:\\.|[^"\\])*")(\s*:)?|\b(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b|\b(true|false|null)\b/gi,
        (_m, str, colon, num, lit) => {
            if (str) {
                return colon
                    ? `<span class="hl-key">${str}</span>${colon}`
                    : `<span class="hl-str">${str}</span>`
            }
            if (num) return `<span class="hl-num">${num}</span>`
            return `<span class="hl-lit">${lit}</span>`
        }
    )
}

export function highlightVdf(text: string): string {
    const escaped = escapeHtml(text)
    if (text.length > MAX_HIGHLIGHT_LENGTH) return escaped

    return escaped
        .split("\n")
        .map((line) => {
            let index = 0
            return line.replace(/"(?:\\.|[^"\\])*"|[{}]/g, (m) => {
                if (m === "{" || m === "}") {
                    return `<span class="hl-punct">${m}</span>`
                }
                const cls = index++ % 2 === 0 ? "hl-key" : "hl-str"
                return `<span class="${cls}">${m}</span>`
            })
        })
        .join("\n")
}
