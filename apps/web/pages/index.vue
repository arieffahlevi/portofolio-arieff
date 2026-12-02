<script setup lang="ts">
const { t } = useI18n()
const { data: profileData } = await useProfile()
const { data: worksData, pending, error, refresh } = await useWorks()

const name = computed(() => profileData.value?.data?.name?.trim() || t('site.name'))
const parts = computed(() => name.value.split(/\s+/).filter(Boolean))
const items = computed(() => worksData.value?.data ?? [])

useHead({ title: name })
</script>

<template>
  <main id="main">
    <section id="top" class="hero">
      <ul class="tags">
        <li>{{ $t('hero.tag1') }}</li>
        <li>{{ $t('hero.tag2') }}</li>
        <li>{{ $t('hero.tag3') }}</li>
      </ul>
      <h1 class="hero-name">
        <span
          v-for="(word, index) in parts"
          :key="`${word}-${index}`"
          :class="{ accent: parts.length > 1 && index === parts.length - 1 }"
        >{{ word }}</span>
      </h1>
      <p class="lead">{{ $t('hero.lead') }}</p>
      <a class="btn" href="#work">{{ $t('hero.cta') }}</a>
    </section>

    <section class="chapter" aria-labelledby="work-title">
      <header id="work" class="work-head">
        <p class="kicker">01 — {{ $t('work.kicker') }}</p>
        <h2 id="work-title" class="display">{{ $t('work.title') }}</h2>
      </header>
      <WorkStack
        :items="items"
        :pending="pending"
        :failed="!!error"
        sticky
        @retry="refresh()"
      />
    </section>

    <ManifestoBlock />
    <GuideBlock />
    <AboutBlock />

    <section id="contact" class="chapter">
      <ContactForm />
    </section>
  </main>
</template>
