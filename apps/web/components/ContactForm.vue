<script setup lang="ts">
import { publicEmail, publicLinks, readSocials } from '~/composables/useSite'

const { t } = useI18n()
const { public: { apiBase } } = useRuntimeConfig()
const { data } = await useProfile()

const links = computed(() => readSocials(data.value?.data?.social_links))
const email = computed(() => publicEmail(links.value))
const sites = computed(() => publicLinks(links.value))

const name = ref('')
const mail = ref('')
const message = ref('')
const pending = ref(false)
const done = ref(false)
const formError = ref('')
const copied = ref(false)
const fieldError = reactive({ name: '', mail: '', message: '' })

function validate() {
  fieldError.name = name.value.trim() ? '' : t('contact.required')
  fieldError.mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()) ? '' : t('contact.emailInvalid')
  fieldError.message = message.value.trim().length >= 2 ? '' : t('contact.required')
  return !fieldError.name && !fieldError.mail && !fieldError.message
}

async function copyEmail() {
  if (!email.value) return
  try {
    await navigator.clipboard.writeText(email.value)
    copied.value = true
  } catch {
    copied.value = false
  }
}

async function onSubmit() {
  formError.value = ''
  copied.value = false
  if (!validate()) return
  pending.value = true
  try {
    await $fetch(`${apiBase}/contact`, {
      method: 'POST',
      body: { name: name.value.trim(), email: mail.value.trim(), message: message.value.trim() },
    })
    done.value = true
  } catch {
    formError.value = t('contact.error')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="contact-grid">
    <div>
      <p class="kicker">05 — {{ t('contact.kicker') }}</p>
      <h2 class="display small">{{ t('contact.title') }}</h2>
      <p class="lead">{{ t('contact.lead') }}</p>
      <button v-if="email" type="button" class="btn ghost" @click="copyEmail">
        {{ copied ? t('contact.copied') : email }}
      </button>
      <ul v-if="sites.length" class="socials">
        <li v-for="site in sites" :key="site.url">
          <a :href="site.url" target="_blank" rel="noopener noreferrer">{{ site.label }} ↗</a>
        </li>
      </ul>
    </div>

    <p v-if="done" class="ok" role="status">{{ t('contact.success') }}</p>
    <form v-else class="form" novalidate @submit.prevent="onSubmit">
      <div class="field">
        <label for="contact-name">{{ t('contact.name') }}</label>
        <input
          id="contact-name"
          v-model="name"
          name="name"
          type="text"
          autocomplete="name"
          :aria-invalid="fieldError.name ? 'true' : undefined"
          :aria-describedby="fieldError.name ? 'contact-name-err' : undefined"
        >
        <p v-if="fieldError.name" id="contact-name-err" class="err">{{ fieldError.name }}</p>
      </div>
      <div class="field">
        <label for="contact-email">{{ t('contact.email') }}</label>
        <input
          id="contact-email"
          v-model="mail"
          name="email"
          type="email"
          autocomplete="email"
          :aria-invalid="fieldError.mail ? 'true' : undefined"
          :aria-describedby="fieldError.mail ? 'contact-email-err' : undefined"
        >
        <p v-if="fieldError.mail" id="contact-email-err" class="err">{{ fieldError.mail }}</p>
      </div>
      <div class="field">
        <label for="contact-message">{{ t('contact.message') }}</label>
        <textarea
          id="contact-message"
          v-model="message"
          name="message"
          :aria-invalid="fieldError.message ? 'true' : undefined"
          :aria-describedby="fieldError.message ? 'contact-message-err' : undefined"
        />
        <p v-if="fieldError.message" id="contact-message-err" class="err">{{ fieldError.message }}</p>
      </div>
      <p v-if="formError" class="err" role="alert">{{ formError }}</p>
      <button class="btn" type="submit" :disabled="pending">
        {{ pending ? t('contact.sending') : t('contact.send') }}
      </button>
    </form>
  </div>
</template>
