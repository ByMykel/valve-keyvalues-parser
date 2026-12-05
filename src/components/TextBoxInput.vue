<script setup lang="ts">
import { computed, ref } from "vue"

const props = defineProps<{
    input: string
    placeholder: string
}>()

const emit = defineEmits<{
    (e: "update:input", value: string): void
}>()

const textarea = ref<HTMLTextAreaElement | null>(null)
const gutter = ref<HTMLElement | null>(null)

const lineNumbers = computed(() => {
    const count = Math.max(1, props.input.split("\n").length)
    return Array.from({ length: count }, (_, i) => i + 1).join("\n")
})

function onScroll() {
    if (gutter.value && textarea.value) {
        gutter.value.scrollTop = textarea.value.scrollTop
    }
}

defineExpose({ textarea })
</script>

<template>
    <div class="editor">
        <div
            ref="gutter"
            class="gutter"
            aria-hidden="true"
            v-text="lineNumbers"
        ></div>
        <textarea
            ref="textarea"
            :value="input"
            class="editor-textarea"
            spellcheck="false"
            autocomplete="off"
            :placeholder="placeholder"
            aria-label="Input"
            @input="emit('update:input', ($event.target as HTMLTextAreaElement).value)"
            @scroll="onScroll"
        ></textarea>
    </div>
</template>

<style scoped>
.editor {
    display: flex;
    height: 100%;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.65;
}

.gutter {
    flex-shrink: 0;
    min-width: 44px;
    padding: 16px 10px 16px 12px;
    overflow: hidden;
    white-space: pre;
    text-align: right;
    color: var(--color-text-faint);
    user-select: none;
}

.editor-textarea {
    flex: 1;
    min-width: 0;
    padding: 16px 16px 16px 4px;
    outline: none;
    resize: none;
    border: none;
    background: transparent;
    color: var(--color-text);
    font: inherit;
    white-space: pre;
    overflow: auto;
    tab-size: 4;
    caret-color: var(--color-accent);
}

.editor-textarea::placeholder {
    color: var(--color-text-faint);
}
</style>
