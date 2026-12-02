<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()

function home() {
  clearError({ redirect: localePath('/') })
}
</script>

<template>
  <div>
    <a class="skip" href="#main">{{ t('a11y.skip') }}</a>
    <SiteHeader />
    <main id="main" class="chapter">
      <p class="kicker">{{ error.statusCode || 404 }}</p>
      <h1 class="display small">{{ t('error.title') }}</h1>
      <p class="lead">{{ t('error.body') }}</p>
      <button type="button" class="btn" @click="home">{{ t('error.home') }}</button>
    </main>
    <SiteFooter />
  </div>
</template>
