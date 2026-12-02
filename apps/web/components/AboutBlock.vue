<script setup lang="ts">
import { pickLocale } from '~/composables/useSite'

const { t, locale } = useI18n()
const { data, error, pending, refresh } = await useProfile()
const profile = computed(() => data.value?.data ?? null)
const name = computed(() => profile.value?.name?.trim() || t('site.name'))
const bio = computed(() => pickLocale(locale.value, profile.value?.bio_id, profile.value?.bio_en))
const mark = computed(() => {
  const bits = name.value.split(/\s+/).filter(Boolean).slice(0, 2)
  return bits.map((part) => part[0]?.toUpperCase() || '').join('') || 'P'
})
</script>

<template>
  <section id="about" class="chapter">
    <p class="kicker">04 — {{ t('about.kicker') }}</p>
    <div class="about-grid">
      <div class="portrait">
        <img v-if="profile?.avatar_url" :src="profile.avatar_url" :alt="name">
        <span v-else class="mark" aria-hidden="true">{{ mark }}</span>
      </div>
      <div>
        <h2 class="display small">{{ name }}</h2>
        <p v-if="pending" class="bio quiet">{{ t('common.loading') }}</p>
        <p v-else-if="error" class="bio">
          {{ t('about.failed') }}
          <button type="button" class="btn ghost" @click="refresh()">{{ t('work.retry') }}</button>
        </p>
        <p v-else-if="bio" class="bio">{{ bio }}</p>
        <p v-else class="bio quiet">{{ t('about.empty') }}</p>
      </div>
    </div>
  </section>
</template>
