<script setup lang="ts">
import { watch } from "vue"
import { useCompare } from "./composables/useCompare"
import { EXAMPLE_INPUT } from "./example"

import InputPanel from "./components/InputPanel.vue"
import ResultsPanel from "./components/ResultsPanel.vue"

const { mode, input, results, summary, convert } = useCompare()

let convertTimer: ReturnType<typeof setTimeout>

function schedule() {
    clearTimeout(convertTimer)
    convertTimer = setTimeout(convert, 150)
}

watch([input, mode], schedule)

// Pre-fill an example only on the user's first visit.
const VISITED_KEY = "kv-parser:visited"
try {
    if (!localStorage.getItem(VISITED_KEY)) {
        input.value = EXAMPLE_INPUT
        localStorage.setItem(VISITED_KEY, "1")
    }
} catch {
    // Storage unavailable (e.g. private mode): skip the example.
}
convert()
</script>

<template>
    <div class="layout">
        <!-- Not shown, but keeps a page heading for search engines and screen readers. -->
        <h1 class="visually-hidden">KeyValues Parser</h1>
        <main class="main">
            <InputPanel
                v-model:input="input"
                v-model:mode="mode"
            />
            <ResultsPanel
                :results="results"
                :mode="mode"
                :summary="summary"
            />
        </main>
    </div>
</template>

<style scoped>
.layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--color-bg);
}

.main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
}

.main > :first-child {
    border-bottom: 1px solid var(--color-border);
}

@media (min-width: 1024px) {
    .layout {
        height: 100vh;
        overflow: hidden;
    }

    .main {
        grid-template-columns: minmax(320px, 2fr) 3fr;
    }

    .main > :first-child {
        border-bottom: none;
        border-right: 1px solid var(--color-border);
    }
}
</style>
