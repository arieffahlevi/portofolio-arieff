<script setup lang="ts">
definePageMeta({ layout: 'admin' })

type Contact = {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  created_at: string
}

type ListMeta = { page: number; limit: number; total: number; totalPages: number }

const PAGE_SIZE = 5

const { t, locale } = useI18n()
const route = useRoute()
const { public: { apiBase } } = useRuntimeConfig()
const { token, setToken, restore } = useAdminSession()

useHead({ title: () => t('inbox.title') })

const phase = ref<'boot' | 'login' | 'list'>('boot')
const rows = ref<Contact[]>([])
const meta = ref<ListMeta>({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 })
const loading = ref(false)
const loadError = ref('')
const notice = ref('')
const editingId = ref('')
const saving = ref(false)
const draft = reactive({ name: '', email: '', message: '' })
const fieldError = reactive({ name: '', email: '', message: '' })
const loginEmail = ref('')
const loginPassword = ref('')
const loginError = ref('')
const signingIn = ref(false)

const page = computed(() => {
  const n = Number.parseInt(String(route.query.page ?? '1'), 10)
  return Number.isFinite(n) && n > 0 ? n : 1
})

function statusOf(error: unknown) {
  if (typeof error === 'object' && error && 'statusCode' in error) {
    const code = (error as { statusCode?: number }).statusCode
    if (typeof code === 'number') return code
  }
  return 0
}

function formatWhen(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

let ticket = 0

async function load() {
  const mine = ++ticket
  loading.value = true
  loadError.value = ''
  notice.value = ''
  editingId.value = ''
  try {
    const res = await $fetch<{ data: Contact[]; meta: ListMeta }>(`${apiBase}/contact`, {
      headers: { Authorization: `Bearer ${token.value}` },
      query: { page: page.value, limit: PAGE_SIZE },
    })
    if (mine !== ticket) return
    rows.value = res.data
    meta.value = res.meta
    phase.value = 'list'
    if (res.meta.totalPages > 0 && page.value > res.meta.totalPages) {
      await go(res.meta.totalPages)
    }
  } catch (error) {
    if (mine !== ticket) return
    const status = statusOf(error)
    if (status === 401 || status === 403) {
      setToken('')
      phase.value = 'login'
      return
    }
    loadError.value = t('inbox.loadError')
    phase.value = 'list'
  } finally {
    if (mine === ticket) loading.value = false
  }
}

function go(next: number) {
  return navigateTo({ path: route.path, query: { page: String(next) } })
}

function validateDraft() {
  fieldError.name = draft.name.trim() ? '' : t('contact.required')
  fieldError.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()) ? '' : t('contact.emailInvalid')
  fieldError.message = draft.message.trim().length >= 2 ? '' : t('contact.required')
  return !fieldError.name && !fieldError.email && !fieldError.message
}

function startEdit(item: Contact) {
  notice.value = ''
  editingId.value = item.id
  draft.name = item.name
  draft.email = item.email
  draft.message = item.message
  fieldError.name = ''
  fieldError.email = ''
  fieldError.message = ''
  nextTick(() => {
    document.getElementById(`edit-name-${item.id}`)?.focus()
  })
}

function cancelEdit() {
  editingId.value = ''
}

async function save(item: Contact) {
  notice.value = ''
  if (!validateDraft()) return
  saving.value = true
  try {
    const res = await $fetch<{ data: Contact }>(`${apiBase}/contact/${item.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token.value}` },
      body: {
        name: draft.name.trim(),
        email: draft.email.trim(),
        message: draft.message.trim(),
      },
    })
    const index = rows.value.findIndex((row) => row.id === item.id)
    if (index >= 0) rows.value[index] = res.data
    editingId.value = ''
    notice.value = t('inbox.saved')
    nextTick(() => document.getElementById(`edit-${item.id}`)?.focus())
  } catch {
    notice.value = t('inbox.saveError')
  } finally {
    saving.value = false
  }
}

async function signIn() {
  loginError.value = ''
  signingIn.value = true
  try {
    const res = await $fetch<{ accessToken: string }>(`${apiBase}/auth/login`, {
      method: 'POST',
      body: { email: loginEmail.value.trim(), password: loginPassword.value },
    })
    loginPassword.value = ''
    setToken(res.accessToken)
    phase.value = 'list'
    await load()
  } catch {
    loginError.value = t('inbox.loginError')
  } finally {
    signingIn.value = false
  }
}

watch(page, (next, prev) => {
  if (next !== prev && phase.value === 'list' && token.value) load()
})

watch(token, (value) => {
  if (!value && phase.value === 'list') {
    rows.value = []
    phase.value = 'login'
  }
})

onMounted(async () => {
  restore()
  if (token.value) await load()
  else phase.value = 'login'
})
</script>

<template>
  <main id="main" class="admin-main">
    <p class="kicker">{{ t('inbox.kicker') }}</p>
    <h1 class="display small">{{ t('inbox.title') }}</h1>

    <p v-if="phase === 'boot' || (phase === 'list' && loading && !rows.length)" role="status">{{ t('common.loading') }}</p>

    <form v-else-if="phase === 'login'" class="form inbox-login" @submit.prevent="signIn">
      <p class="lead">{{ t('inbox.loginLead') }}</p>
      <div class="field">
        <label for="inbox-login-email">{{ t('contact.email') }}</label>
        <input
          id="inbox-login-email"
          v-model="loginEmail"
          name="email"
          type="email"
          autocomplete="username"
          required
        >
      </div>
      <div class="field">
        <label for="inbox-login-password">{{ t('inbox.password') }}</label>
        <input
          id="inbox-login-password"
          v-model="loginPassword"
          name="password"
          type="password"
          autocomplete="current-password"
          required
          minlength="8"
        >
      </div>
      <p v-if="loginError" class="err" role="alert">{{ loginError }}</p>
      <button class="btn" type="submit" :disabled="signingIn">
        {{ signingIn ? t('inbox.signingIn') : t('admin.login') }}
      </button>
    </form>

    <section v-else :aria-busy="loading">
      <p class="lead">{{ t('inbox.lead') }}</p>
      <p v-if="notice" class="count-line" role="status">{{ notice }}</p>
      <p v-if="loadError" class="err" role="alert">{{ loadError }}</p>
      <button v-if="loadError" class="btn slim" type="button" @click="load">{{ t('inbox.retry') }}</button>

      <p v-else-if="!loading && meta.total === 0" class="lead">{{ t('inbox.empty') }}</p>

      <template v-else>
        <p class="count-line">{{ t('inbox.count', { total: meta.total }) }}</p>
        <ul class="inbox-list">
          <li v-for="item in rows" :key="item.id" class="inbox-item">
            <article :aria-labelledby="`contact-${item.id}`">
              <h2 :id="`contact-${item.id}`">{{ item.name }}</h2>
              <p class="inbox-meta">
                <a :href="`mailto:${item.email}`">{{ item.email }}</a>
                <time :datetime="item.created_at">{{ formatWhen(item.created_at) }}</time>
                <span>{{ item.read ? t('inbox.read') : t('inbox.unread') }}</span>
              </p>

              <form v-if="editingId === item.id" class="form" @submit.prevent="save(item)">
                <div class="field">
                  <label :for="`edit-name-${item.id}`">{{ t('contact.name') }}</label>
                  <input
                    :id="`edit-name-${item.id}`"
                    v-model="draft.name"
                    name="name"
                    type="text"
                    autocomplete="name"
                    :aria-invalid="fieldError.name ? 'true' : undefined"
                    :aria-describedby="fieldError.name ? `edit-name-err-${item.id}` : undefined"
                  >
                  <p v-if="fieldError.name" :id="`edit-name-err-${item.id}`" class="err">{{ fieldError.name }}</p>
                </div>
                <div class="field">
                  <label :for="`edit-email-${item.id}`">{{ t('contact.email') }}</label>
                  <input
                    :id="`edit-email-${item.id}`"
                    v-model="draft.email"
                    name="email"
                    type="email"
                    autocomplete="email"
                    :aria-invalid="fieldError.email ? 'true' : undefined"
                    :aria-describedby="fieldError.email ? `edit-email-err-${item.id}` : undefined"
                  >
                  <p v-if="fieldError.email" :id="`edit-email-err-${item.id}`" class="err">{{ fieldError.email }}</p>
                </div>
                <div class="field">
                  <label :for="`edit-message-${item.id}`">{{ t('contact.message') }}</label>
                  <textarea
                    :id="`edit-message-${item.id}`"
                    v-model="draft.message"
                    name="message"
                    :aria-invalid="fieldError.message ? 'true' : undefined"
                    :aria-describedby="fieldError.message ? `edit-message-err-${item.id}` : undefined"
                  />
                  <p v-if="fieldError.message" :id="`edit-message-err-${item.id}`" class="err">{{ fieldError.message }}</p>
                </div>
                <div class="inbox-actions">
                  <button class="btn slim" type="submit" :disabled="saving">
                    {{ saving ? t('inbox.saving') : t('inbox.save') }}
                  </button>
                  <button class="btn slim ghost" type="button" :disabled="saving" @click="cancelEdit">
                    {{ t('inbox.cancel') }}
                  </button>
                </div>
              </form>

              <template v-else>
                <p class="inbox-msg">{{ item.message }}</p>
                <button :id="`edit-${item.id}`" class="btn slim" type="button" @click="startEdit(item)">
                  {{ t('inbox.edit') }}
                </button>
              </template>
            </article>
          </li>
        </ul>

        <nav v-if="meta.total > 0" class="pager" :aria-label="t('inbox.paging')">
          <button class="btn slim ghost" type="button" :disabled="page <= 1 || loading" @click="go(page - 1)">
            {{ t('inbox.prev') }}
          </button>
          <p>{{ t('inbox.page', { page: meta.page, total: Math.max(meta.totalPages, 1) }) }}</p>
          <button class="btn slim ghost" type="button" :disabled="page >= meta.totalPages || loading" @click="go(page + 1)">
            {{ t('inbox.next') }}
          </button>
        </nav>
      </template>
    </section>
  </main>
</template>
