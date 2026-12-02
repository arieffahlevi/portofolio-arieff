<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()
const { data } = await useProfile()

const name = computed(() => data.value?.data?.name?.trim() || t('site.name'))
const mark = computed(() => {
  const bits = name.value.split(/\s+/).filter(Boolean).slice(0, 2)
  const letters = bits.map((part) => part[0]?.toUpperCase() || '').join('')
  return letters || 'P'
})

const onHome = computed(() => route.path === '/' || route.path === '/en' || route.path === '/en/')
const current = ref('')

function chapter(id: string) {
  const base = localePath('/') || '/'
  return `${base}#${id}`
}

let observer: IntersectionObserver | null = null

function bindSpy() {
  observer?.disconnect()
  current.value = ''
  if (!onHome.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible?.target.id) current.value = visible.target.id
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: [0.1, 0.25] },
  )
  for (const id of ['work', 'about', 'contact']) {
    const el = document.getElementById(id)
    if (el) observer.observe(el)
  }
}

onMounted(bindSpy)
watch(() => route.path, () => nextTick(bindSpy))
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <header class="nav">
    <NuxtLink class="brand" :to="localePath('/')">
      <span class="mark" aria-hidden="true">{{ mark }}</span>
      <span class="brand-name">{{ name }}</span>
    </NuxtLink>
    <nav class="nav-links" :aria-label="t('a11y.nav')">
      <NuxtLink :to="chapter('work')" :aria-current="current === 'work' ? 'location' : undefined">{{ t('nav.work') }}</NuxtLink>
      <NuxtLink :to="chapter('about')" :aria-current="current === 'about' ? 'location' : undefined">{{ t('nav.about') }}</NuxtLink>
      <NuxtLink :to="chapter('contact')" :aria-current="current === 'contact' ? 'location' : undefined">{{ t('nav.contact') }}</NuxtLink>
    </nav>
    <div class="locales" role="group" :aria-label="t('a11y.locale')">
      <NuxtLink :to="switchLocalePath('id')" :aria-current="locale === 'id' ? 'true' : undefined">ID</NuxtLink>
      <NuxtLink :to="switchLocalePath('en')" :aria-current="locale === 'en' ? 'true' : undefined">EN</NuxtLink>
    </div>
  </header>
</template>
