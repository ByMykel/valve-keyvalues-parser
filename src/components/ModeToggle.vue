<script setup lang="ts">
import IconArrowRight from "./icons/IconArrowRight.vue"
import { Mode } from "../types"

defineProps<{ mode: Mode }>()

const emit = defineEmits<{
    (e: "update:mode", value: Mode): void
}>()

const modes: { value: Mode; from: string; to: string }[] = [
    { value: "parse", from: "VDF", to: "JSON" },
    { value: "stringify", from: "JSON", to: "VDF" }
]
</script>

<template>
    <div
        class="segmented"
        role="radiogroup"
        aria-label="Conversion direction"
    >
        <button
            v-for="m in modes"
            :key="m.value"
            role="radio"
            :aria-checked="mode === m.value"
            :aria-label="`${m.from} to ${m.to}`"
            :class="{ active: mode === m.value }"
            @click="emit('update:mode', m.value)"
        >
            {{ m.from }}
            <IconArrowRight class="arrow" />
            {{ m.to }}
        </button>
    </div>
</template>

<style scoped>
/* Tabs with an underline. The tab row stretches to the full height of the
   bar it sits in, so the underline lands on the bar's bottom border. */
.segmented {
    display: flex;
    align-self: stretch;
    gap: 16px;
    margin: -6px 0;
}

.segmented button {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 2px;
    border: none;
    background: none;
    color: var(--color-text-muted);
    font: inherit;
    font-size: 0.8125rem;
    cursor: pointer;
    transition: color 0.15s;
}

.segmented button:hover {
    color: var(--color-text);
}

.segmented button.active {
    color: var(--color-text);
}

.segmented button.active::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    background-color: var(--color-text);
}

.segmented button:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: -2px;
    border-radius: 2px;
}

.arrow {
    width: 14px;
    height: 14px;
    opacity: 0.7;
}
</style>
