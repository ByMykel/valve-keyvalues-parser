export function formatBytes(text: string): string {
    const bytes = new Blob([text]).size
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function countLines(text: string): number {
    return text === "" ? 0 : text.split("\n").length
}
