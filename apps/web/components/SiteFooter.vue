<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { data } = await useProfile()
const name = computed(() => data.value?.data?.name?.trim() || t('site.name'))
const year = new Date().getFullYear()
const clock = ref('')
let timer: ReturnType<typeof setInterval> | undefined

function tick() {
  const tag = locale.value === 'en' ? 'en-GB' : 'id-ID'
  clock.value = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit' }).format(new Date())
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 30000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <footer class="foot">
    <p>{{ name }}</p>
    <p>© {{ year }}</p>
    <p v-if="clock">{{ t('footer.localTime') }} {{ clock }}</p>
    <NuxtLink :to="`${localePath('/')}#top`">{{ t('footer.top') }} ↑</NuxtLink>
  </footer>
</template>
