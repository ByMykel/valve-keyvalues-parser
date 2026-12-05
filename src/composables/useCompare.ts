import { computed, ref } from "vue"
import { libraries } from "../libraries"
import { Library, LibraryResult, Mode } from "../types"

function runLibrary(
    library: Library,
    mode: Mode,
    input: string,
    json: { value: object | null; error: string }
): Omit<LibraryResult, "differs"> {
    const base = { library, output: "", error: "" }

    if (!input.trim()) return { ...base, status: "empty" }

    if (mode === "stringify") {
        if (!library.stringify) {
            return {
                ...base,
                status: "unsupported",
                error: `${library.name} can only parse; it has no stringify.`
            }
        }
        if (json.error) {
            return { ...base, status: "error", error: json.error }
        }
    }

    try {
        const output =
            mode === "parse"
                ? JSON.stringify(library.parse(input), null, 4)
                : library.stringify!(json.value as object)
        return { ...base, status: "ok", output }
    } catch (err: unknown) {
        return {
            ...base,
            status: "error",
            error: err instanceof Error ? err.message : String(err)
        }
    }
}

export function useCompare() {
    const mode = ref<Mode>("parse")
    const input = ref("")
    const results = ref<LibraryResult[]>([])

    function convert() {
        const json: { value: object | null; error: string } = {
            value: null,
            error: ""
        }
        if (mode.value === "stringify" && input.value.trim()) {
            try {
                json.value = JSON.parse(input.value)
            } catch (err: unknown) {
                json.error = `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`
            }
        }

        const raw = libraries.map((lib) =>
            runLibrary(lib, mode.value, input.value, json)
        )

        // Group identical outputs; anything outside the largest group differs.
        const counts = new Map<string, number>()
        for (const r of raw) {
            if (r.status === "ok") {
                counts.set(r.output, (counts.get(r.output) ?? 0) + 1)
            }
        }
        const top = Math.max(0, ...counts.values())

        results.value = raw.map((r) => ({
            ...r,
            differs:
                r.status === "ok" &&
                counts.size > 1 &&
                (counts.get(r.output) ?? 0) < top
        }))
    }

    const summary = computed(() => {
        const attempted = results.value.filter(
            (r) => r.status === "ok" || r.status === "error"
        )
        const succeeded = attempted.filter((r) => r.status === "ok")
        const distinct = new Set(succeeded.map((r) => r.output)).size
        return {
            empty: results.value.every((r) => r.status === "empty"),
            attempted: attempted.length,
            succeeded: succeeded.length,
            distinct
        }
    })

    convert()

    return { mode, input, results, summary, convert }
}
