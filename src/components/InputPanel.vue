<script setup lang="ts">
import { computed } from "vue"
import TextBoxInput from "./TextBoxInput.vue"
import ModeToggle from "./ModeToggle.vue"
import { Mode } from "../types"
import { countLines, formatBytes } from "../utils/format"

const props = defineProps<{
    input: string
    mode: Mode
}>()

const emit = defineEmits<{
    (e: "update:input", value: string): void
    (e: "update:mode", value: Mode): void
}>()

const meta = computed(() =>
    props.input
        ? `${countLines(props.input)} lines · ${formatBytes(props.input)}`
        : ""
)

const placeholder = computed(() =>
    props.mode === "parse"
        ? "Paste KeyValues (VDF) here"
        : "Paste JSON here"
)
</script>

<template>
    <section class="panel">
        <div class="panel-header">
            <ModeToggle
                :mode="mode"
                @update:mode="emit('update:mode', $event)"
            />
            <span class="meta">{{ meta }}</span>
            <span class="spacer"></span>
            <button
                v-if="input"
                class="text-btn"
                @click="emit('update:input', '')"
            >
                Clear
            </button>
        </div>
        <div class="panel-body">
            <TextBoxInput
                :input="input"
                :placeholder="placeholder"
                @update:input="emit('update:input', $event)"
            />
        </div>
    </section>
</template>

<style scoped>
.panel {
    display: flex;
    flex-direction: column;
    min-height: 280px;
    min-width: 0;
    background-color: var(--color-card);
}

.panel-header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 8px 6px 14px;
    border-bottom: 1px solid var(--color-border);
    flex-wrap: wrap;
}

.meta {
    margin-left: 8px;
    padding-left: 12px;
    border-left: 1px solid var(--color-border);
    font-size: 0.75rem;
    line-height: 16px;
    color: var(--color-text-muted);
}

.meta:empty {
    display: none;
}

.spacer {
    flex: 1;
}

.text-btn {
    padding: 5px 8px;
    border: none;
    border-radius: 6px;
    background: none;
    color: var(--color-text-muted);
    font: inherit;
    font-size: 0.75rem;
    cursor: pointer;
    transition: all 0.15s;
}

.text-btn:hover {
    color: var(--color-text);
    background-color: var(--color-card-raised);
}

.panel-body {
    flex: 1;
    min-height: 0;
}

/* Below desktop the page scrolls: give the editor a fixed height so the
   results stay reachable, and let the textarea scroll internally. */
@media (max-width: 1023px) {
    .panel {
        height: min(45vh, 360px);
        min-height: 220px;
    }
}

/* Small phones: the toggle and Clear button come first. */
@media (max-width: 419px) {
    .meta {
        display: none;
    }
}
</style>
