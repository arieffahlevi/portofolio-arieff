<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { token, setToken, restore } = useAdminSession()

onMounted(restore)

function logout() {
  setToken('')
}
</script>

<template>
  <div>
    <a class="skip" href="#main">{{ t('a11y.skip') }}</a>
    <header class="nav">
      <NuxtLink class="brand" :to="localePath('/')">
        <span class="mark" aria-hidden="true">P</span>
        <span class="brand-name">{{ t('inbox.kicker') }}</span>
      </NuxtLink>
      <nav class="nav-links" :aria-label="t('a11y.nav')">
        <NuxtLink :to="localePath('/admin/contacts')" aria-current="location">{{ t('inbox.kicker') }}</NuxtLink>
      </nav>
      <div class="locales" role="group" :aria-label="t('a11y.locale')">
        <NuxtLink :to="switchLocalePath('id')" :aria-current="locale === 'id' ? 'true' : undefined">ID</NuxtLink>
        <NuxtLink :to="switchLocalePath('en')" :aria-current="locale === 'en' ? 'true' : undefined">EN</NuxtLink>
        <button v-if="token" type="button" @click="logout">{{ t('inbox.logout') }}</button>
      </div>
    </header>
    <slot />
  </div>
</template>
