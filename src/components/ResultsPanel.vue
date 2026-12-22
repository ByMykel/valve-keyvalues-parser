<script setup lang="ts">
import ResultColumn from "./ResultColumn.vue"
import IconGitHub from "./icons/IconGitHub.vue"
import { LibraryResult, Mode } from "../types"

defineProps<{
    results: LibraryResult[]
    mode: Mode
    summary: {
        empty: boolean
        attempted: number
        succeeded: number
        distinct: number
    }
}>()

</script>

<template>
    <section class="results">
        <div class="summary">
            <template v-if="summary.empty">
                <span class="hint">
                    Paste {{ mode === "parse" ? "VDF" : "JSON" }} on the left
                    to run it through every library.
                </span>
            </template>
            <template v-else>
                <span class="stat">
                    {{ summary.succeeded }} of {{ summary.attempted }}
                    succeeded
                </span>
                <span
                    v-if="summary.succeeded > 1"
                    class="stat"
                >
                    {{
                        summary.distinct === 1
                            ? "All outputs identical"
                            : `${summary.distinct} different results`
                    }}
                </span>
            </template>
            <div class="links">
                <span class="note">Not affiliated with Valve</span>
                <a
                    href="https://bymykel.com/privacy/"
                    class="link"
                >Privacy</a>
                <a
                    href="https://github.com/ByMykel/valve-keyvalues-parser"
                    target="_blank"
                    rel="noopener"
                    class="link"
                    title="Source code for this site on GitHub"
                >
                    <IconGitHub class="github-icon" />
                    <span class="github-label">Source code</span>
                </a>
            </div>
        </div>
        <div class="columns">
            <ResultColumn
                v-for="result in results"
                :key="result.library.name"
                :result="result"
                :mode="mode"
            />
        </div>
    </section>
</template>

<style scoped>
.results {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background-color: var(--color-card-sunken);
}

.summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 8px 6px 16px;
    border-bottom: 1px solid var(--color-border);
    flex-wrap: wrap;
}

.links {
    display: flex;
    align-items: center;
    margin-left: auto;
    font-size: 0.8125rem;
}

.note {
    margin-right: 6px;
    color: var(--color-text-muted);
}

.link {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 8px;
    text-decoration: none;
    border-radius: 6px;
    color: var(--color-text-muted);
    transition: all 0.15s;
}

.link:hover {
    color: var(--color-text);
    background-color: var(--color-card-raised);
}

.github-icon {
    width: 16px;
    height: 16px;
}

@media (max-width: 479px), (min-width: 1024px) and (max-width: 1151px) {
    .github-label {
        display: none;
    }
}

.stat {
    font-size: 0.8125rem;
    color: var(--color-text);
}

.stat + .stat::before {
    content: "·";
    margin-right: 8px;
    color: var(--color-text-faint);
}

.hint {
    font-size: 0.75rem;
    color: var(--color-text-muted);
}

.columns {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
}

.columns > * {
    border-right: none;
    border-bottom: 1px solid var(--color-border);
}

@media (min-width: 768px) {
    .columns {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .columns > * {
        border-bottom: none;
        border-right: 1px solid var(--color-border);
    }

    .columns > *:last-child {
        border-right: none;
    }
}
</style>
