<script setup lang="ts">
const { t } = useI18n()
const items = computed(() => [
  { title: t('guide.i1t'), body: t('guide.i1b') },
  { title: t('guide.i2t'), body: t('guide.i2b') },
  { title: t('guide.i3t'), body: t('guide.i3b') },
])
</script>

<template>
  <section id="guide" class="chapter">
    <p class="kicker">03 — {{ t('guide.kicker') }}</p>
    <h2 class="display small">{{ t('guide.title') }}</h2>
    <div class="guide-list">
      <article v-for="(item, index) in items" :key="item.title" class="guide-row">
        <span class="idx">0{{ index + 1 }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.body }}</p>
      </article>
    </div>
  </section>
</template>
