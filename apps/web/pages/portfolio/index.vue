<script setup lang="ts">
const { t } = useI18n()
const { data, pending, error, refresh } = await useWorks()
const items = computed(() => data.value?.data ?? [])
useHead({ title: () => t('work.title') })
</script>

<template>
  <main id="main" class="chapter">
    <header class="work-head">
      <p class="kicker">01 — {{ $t('work.kicker') }}</p>
      <h1 class="display">{{ $t('work.title') }}</h1>
    </header>
    <WorkStack
      :items="items"
      :pending="pending"
      :failed="!!error"
      @retry="refresh()"
    />
  </main>
</template>
