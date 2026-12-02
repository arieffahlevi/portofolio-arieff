<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('contact.kicker') })
</script>

<template>
  <main id="main" class="chapter">
    <ContactForm />
  </main>
</template>
