<script setup>
import { computed } from 'vue';

// Reusable labelled input with validation message; works with v-model
const model = defineModel({ type: String, default: '' });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  inputmode: { type: String, default: undefined },
  autocomplete: { type: String, default: 'off' },
});

const describedBy = computed(() =>
  [props.error && `${props.id}-error`, props.hint && `${props.id}-hint`].filter(Boolean).join(' ') || undefined
);
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id">
      {{ label }}<span v-if="required" class="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="id"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :aria-invalid="!!error"
      :aria-describedby="describedBy"
    />
    <small v-if="hint && !error" :id="`${id}-hint`" class="hint">{{ hint }}</small>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>
