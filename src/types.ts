export type Mode = "parse" | "stringify"

export interface Library {
    name: string
    npm: string
    github: string
    parse: (value: string) => object
    stringify: ((value: object) => string) | null
}

export type ResultStatus = "empty" | "ok" | "error" | "unsupported"

export interface LibraryResult {
    library: Library
    status: ResultStatus
    output: string
    error: string
    /** True when this output disagrees with the majority of successful outputs. */
    differs: boolean
}
