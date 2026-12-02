<script setup lang="ts">
const { t } = useI18n()
const once = computed(() => [t('hero.tag1'), t('hero.tag2'), t('hero.tag3'), t('nav.work'), t('nav.about')])
const loop = computed(() => [...once.value, ...once.value])
</script>

<template>
  <section id="manifesto" class="chapter manifesto" :aria-label="t('manifesto.label')">
    <p class="kicker">02 — {{ t('manifesto.label') }}</p>
    <div class="lines">
      <p class="line">{{ t('manifesto.l1') }}</p>
      <p class="line soft">{{ t('manifesto.l2') }}</p>
      <p class="line">{{ t('manifesto.l3') }}</p>
      <p class="line soft">{{ t('manifesto.l4') }}</p>
    </div>
    <div class="roll" aria-hidden="true">
      <div class="roll-track">
        <span v-for="(word, index) in loop" :key="`${word}-${index}`">{{ word }}</span>
      </div>
    </div>
  </section>
</template>
