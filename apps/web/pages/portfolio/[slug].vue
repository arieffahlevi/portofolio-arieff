<script setup lang="ts">
import type { WorkItem } from '~/composables/useSite'
import { pickLocale } from '~/composables/useSite'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { public: { apiBase } } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))

const { data, pending, error } = await useAsyncData(
  `work-${slug.value}`,
  () => $fetch<{ data: WorkItem }>(`${apiBase}/portfolio/${slug.value}`),
  { watch: [slug] },
)

const item = computed(() => data.value?.data ?? null)
const title = computed(() => item.value ? pickLocale(locale.value, item.value.title_id, item.value.title_en) : t('detail.missing'))
const body = computed(() => item.value ? pickLocale(locale.value, item.value.description_id, item.value.description_en) : '')
const back = computed(() => `${localePath('/')}#work`)

useHead({ title })
</script>

<template>
  <main id="main" class="chapter detail">
    <p v-if="pending" class="quiet">{{ $t('common.loading') }}</p>
    <template v-else-if="item">
      <NuxtLink class="back" :to="back">← {{ $t('detail.back') }}</NuxtLink>
      <p class="kicker">{{ $t('work.fig') }}</p>
      <h1 class="display">{{ title }}</h1>
      <div class="frame wide">
        <img v-if="item.cover_url" :src="item.cover_url" :alt="title">
        <div v-else class="ph"><span>01</span></div>
        <i class="corner tl" aria-hidden="true" />
        <i class="corner tr" aria-hidden="true" />
        <i class="corner bl" aria-hidden="true" />
        <i class="corner br" aria-hidden="true" />
      </div>
      <p v-if="body" class="detail-body">{{ body }}</p>
    </template>
    <template v-else>
      <h1 class="display small">{{ $t('detail.missing') }}</h1>
      <p v-if="error" class="quiet">{{ $t('work.error') }}</p>
      <NuxtLink class="btn" :to="localePath('/portfolio')">{{ $t('detail.back') }}</NuxtLink>
    </template>
  </main>
</template>
