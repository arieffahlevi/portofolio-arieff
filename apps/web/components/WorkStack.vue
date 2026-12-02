<script setup lang="ts">
import type { WorkItem } from '~/composables/useSite'
import { pickLocale } from '~/composables/useSite'

withDefaults(defineProps<{
  items: WorkItem[]
  pending?: boolean
  failed?: boolean
  sticky?: boolean
}>(), {
  pending: false,
  failed: false,
  sticky: false,
})

const emit = defineEmits(['retry'])
const { t, locale } = useI18n()
const localePath = useLocalePath()
const dims = reactive<Record<string, string>>({})

function titleOf(item: WorkItem) {
  return pickLocale(locale.value, item.title_id, item.title_en)
}
function bodyOf(item: WorkItem) {
  return pickLocale(locale.value, item.description_id, item.description_en)
}
function pad(n: number) {
  return String(n).padStart(2, '0')
}
function onLoad(id: string, event: Event) {
  const img = event.target as HTMLImageElement
  if (img.naturalWidth) dims[id] = `${img.naturalWidth} × ${img.naturalHeight}`
}
</script>

<template>
  <div>
    <ul v-if="items.length" class="work-index">
      <li v-for="(item, index) in items" :key="`idx-${item.id}`">
        <NuxtLink :to="localePath(`/portfolio/${item.slug}`)">{{ pad(index + 1) }} {{ titleOf(item) }}</NuxtLink>
      </li>
    </ul>

    <div v-if="pending && !items.length" class="stack" aria-busy="true">
      <article class="card">
        <div class="wk-link">
          <div class="frame"><div class="ph skel" /></div>
          <p class="quiet">{{ t('work.loading') }}</p>
        </div>
      </article>
    </div>

    <div v-else-if="failed && !items.length" class="stack">
      <article class="card">
        <div class="wk-link">
          <p>{{ t('work.error') }}</p>
          <button type="button" class="btn" @click="emit('retry')">{{ t('work.retry') }}</button>
        </div>
      </article>
    </div>

    <div v-else-if="!items.length" class="stack">
      <article class="card">
        <div class="wk-link">
          <div class="frame">
            <div class="ph"><span>00</span></div>
            <i class="corner tl" aria-hidden="true" />
            <i class="corner tr" aria-hidden="true" />
            <i class="corner bl" aria-hidden="true" />
            <i class="corner br" aria-hidden="true" />
          </div>
          <div>
            <p class="num">00</p>
            <h3 class="wk-title">{{ t('work.emptyTitle') }}</h3>
            <p class="wk-body">{{ t('work.emptyBody') }}</p>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="stack" :class="{ 'is-sticky': sticky && items.length > 1 }">
      <article
        v-for="(item, index) in items"
        :key="item.id"
        class="card"
        :style="sticky ? { top: `${76 + index * 18}px`, zIndex: String(index + 1) } : undefined"
      >
        <NuxtLink class="wk-link" :to="localePath(`/portfolio/${item.slug}`)">
          <div class="frame">
            <img
              v-if="item.cover_url"
              :src="item.cover_url"
              :alt="titleOf(item)"
              @load="onLoad(item.id, $event)"
            >
            <div v-else class="ph"><span>{{ pad(index + 1) }}</span></div>
            <i class="corner tl" aria-hidden="true" />
            <i class="corner tr" aria-hidden="true" />
            <i class="corner bl" aria-hidden="true" />
            <i class="corner br" aria-hidden="true" />
            <span class="dims">{{ dims[item.id] || t('work.cover') }}</span>
          </div>
          <div>
            <p class="fig">{{ t('work.fig') }} {{ pad(index + 1) }}</p>
            <p class="num">{{ pad(index + 1) }} / {{ pad(items.length) }}</p>
            <h3 class="wk-title">{{ titleOf(item) }}</h3>
            <p v-if="bodyOf(item)" class="wk-body">{{ bodyOf(item) }}</p>
            <span class="more">{{ t('work.open') }} →</span>
          </div>
        </NuxtLink>
      </article>
    </div>
  </div>
</template>
