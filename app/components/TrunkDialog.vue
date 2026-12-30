<script setup lang="ts">
const props = defineProps<{ title: string, wide?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="trunk-dialog" :class="{ 'dialog-wide': props.wide }" :aria-label="title" @cancel.prevent="emit('close')" @click.self="emit('close')">
    <slot />
  </dialog>
</template>
