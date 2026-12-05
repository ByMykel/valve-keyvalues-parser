<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import IconCopy from "./icons/IconCopy.vue"
import IconCheck from "./icons/IconCheck.vue"
import IconX from "./icons/IconX.vue"
import IconDownload from "./icons/IconDownload.vue"
import IconNpm from "./icons/IconNpm.vue"
import IconGitHub from "./icons/IconGitHub.vue"
import { LibraryResult, Mode } from "../types"
import { highlightJson, highlightVdf } from "../utils/highlight"

const props = defineProps<{
    result: LibraryResult
    mode: Mode
}>()

const copied = ref(false)

// On small screens the body is height-capped (see CSS); long output is
// revealed with "Show all". On desktop the cap is off, so this stays false.
const body = ref<HTMLElement | null>(null)
const expanded = ref(false)
const overflowing = ref(false)

const lineCount = computed(() => props.result.output.split("\n").length)

function measure() {
    const el = body.value
    if (!el || expanded.value) return
    overflowing.value = el.scrollHeight > el.clientHeight + 1
}

let observer: ResizeObserver | null = null
onMounted(() => {
    observer = new ResizeObserver(measure)
    if (body.value) {
        observer.observe(body.value)
        // Observe the content too, so output changes are picked up.
        for (const child of body.value.children) observer.observe(child)
    }
    measure()
})
onBeforeUnmount(() => observer?.disconnect())

function onContentChange(el: Element | null) {
    if (el && observer) observer.observe(el)
}

function toggleExpanded() {
    expanded.value = !expanded.value
    if (!expanded.value) {
        body.value?.closest(".column")?.scrollIntoView({ block: "nearest" })
    }
}

const html = computed(() =>
    props.mode === "parse"
        ? highlightJson(props.result.output)
        : highlightVdf(props.result.output)
)

async function copy() {
    try {
        await navigator.clipboard.writeText(props.result.output)
        copied.value = true
        setTimeout(() => (copied.value = false), 1500)
    } catch (err) {
        console.error("Failed to copy:", err)
    }
}

function download() {
    const ext = props.mode === "parse" ? "json" : "vdf"
    const name = props.result.library.name.replace(/[@/]/g, "")
    const blob = new Blob([props.result.output], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${name}-output.${ext}`
    a.click()
    URL.revokeObjectURL(url)
}
</script>

<template>
    <article class="column">
        <div class="column-header">
            <div class="row">
                <IconCheck
                    v-if="result.status === 'ok'"
                    class="state-icon is-ok"
                    aria-label="Succeeded"
                />
                <IconX
                    v-else-if="result.status === 'error'"
                    class="state-icon is-failed"
                    aria-label="Failed"
                />
                <span class="name">{{ result.library.name }}</span>
                <a
                    :href="result.library.npm"
                    target="_blank"
                    rel="noopener"
                    class="icon-btn"
                    title="View on npm"
                >
                    <IconNpm class="icon" />
                </a>
                <a
                    :href="result.library.github"
                    target="_blank"
                    rel="noopener"
                    class="icon-btn"
                    title="View on GitHub"
                >
                    <IconGitHub class="icon" />
                </a>
                <span class="spacer"></span>
                <template v-if="result.status === 'ok'">
                    <button
                        class="icon-btn"
                        :title="copied ? 'Copied!' : 'Copy output'"
                        @click="copy"
                    >
                        <IconCheck
                            v-if="copied"
                            class="icon is-ok"
                        />
                        <IconCopy
                            v-else
                            class="icon"
                        />
                    </button>
                    <button
                        class="icon-btn"
                        :title="`Download .${mode === 'parse' ? 'json' : 'vdf'}`"
                        @click="download"
                    >
                        <IconDownload class="icon" />
                    </button>
                </template>
            </div>

            <!-- Always rendered so every column header has the same height. -->
            <div class="meta">
                <template v-if="result.status === 'ok'">
                    <span
                        v-if="result.differs"
                        class="is-warn"
                        title="This output is different from the other libraries"
                        >Differs from others</span
                    >
                </template>
                <span
                    v-else-if="result.status === 'error'"
                    class="is-failed"
                    >Failed</span
                >
                <span v-else-if="result.status === 'unsupported'">Parse only</span>
            </div>
        </div>

        <div
            ref="body"
            class="column-body"
            :class="{ collapsed: !expanded, overflowing }"
        >
            <p
                v-if="result.status === 'empty'"
                class="message"
            >
                Output appears here.
            </p>
            <p
                v-else-if="result.status === 'unsupported'"
                class="message"
            >
                {{ result.error }}
            </p>
            <pre
                v-else-if="result.status === 'error'"
                class="code error-text"
                >{{ result.error }}</pre
            >
            <pre
                v-else
                :ref="(el) => onContentChange(el as Element | null)"
                class="code"
                tabindex="0"
                v-html="html"
            ></pre>
        </div>
        <button
            v-if="result.status === 'ok' && (overflowing || expanded)"
            class="expand-btn"
            @click="toggleExpanded"
        >
            {{ expanded ? "Show less" : `Show all ${lineCount} lines` }}
        </button>
    </article>
</template>

<style scoped>
.column {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 240px;
}

.column-header {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    height: 60px;
    flex-shrink: 0;
    padding: 0 8px 0 14px;
    border-bottom: 1px solid var(--color-border);
}

.row {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 26px;
}

.state-icon {
    width: 14px;
    height: 14px;
    margin-right: 6px;
    flex-shrink: 0;
}

.name {
    margin-right: 4px;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.spacer {
    flex: 1;
}

.icon-btn {
    display: grid;
    place-items: center;
    padding: 5px;
    border: none;
    border-radius: 6px;
    background: none;
    color: var(--color-text-muted);
    cursor: pointer;
    transition: all 0.15s;
}

.icon-btn:hover {
    color: var(--color-text);
    background-color: var(--color-card-raised);
}

.icon {
    width: 15px;
    height: 15px;
}

.meta {
    display: flex;
    gap: 12px;
    height: 18px;
    font-size: 0.75rem;
    color: var(--color-text-muted);
    white-space: nowrap;
    overflow: hidden;
}

.is-ok {
    color: var(--color-success);
}

.is-failed {
    color: var(--color-error);
}

.is-warn {
    color: var(--color-warning);
}

.column-body {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
}

.expand-btn {
    display: none;
}

/* Below desktop the page scrolls, so cap each output instead of letting
   it grow to its full length. */
@media (max-width: 1023px) {
    .column {
        min-height: 0;
    }

    .column-body.collapsed {
        max-height: 280px;
        overflow-y: hidden;
    }

    .column-body.collapsed.overflowing::after {
        content: "";
        position: sticky;
        bottom: 0;
        display: block;
        height: 56px;
        margin-top: -56px;
        background: linear-gradient(transparent, var(--color-card-sunken));
        pointer-events: none;
    }

    .expand-btn {
        display: block;
        width: 100%;
        padding: 10px;
        border: none;
        border-top: 1px solid var(--color-border);
        background: none;
        color: var(--color-text-muted);
        font: inherit;
        font-size: 0.8125rem;
        cursor: pointer;
    }

    .expand-btn:hover {
        color: var(--color-text);
        background-color: var(--color-card-raised);
    }
}

.code {
    margin: 0;
    padding: 12px 14px;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    line-height: 1.65;
    white-space: pre;
    tab-size: 4;
    outline: none;
}

.error-text {
    color: #fca5a5;
    white-space: pre-wrap;
    word-break: break-word;
}

.message {
    padding: 12px 14px;
    font-size: 0.8125rem;
    color: var(--color-text-faint);
}

.code :deep(.hl-key) {
    color: #a5b4fc;
}

.code :deep(.hl-str) {
    color: #86efac;
}

.code :deep(.hl-num) {
    color: #fcd34d;
}

.code :deep(.hl-lit) {
    color: #f9a8d4;
}

.code :deep(.hl-punct) {
    color: var(--color-text-faint);
}
</style>
