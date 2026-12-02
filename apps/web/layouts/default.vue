<template>
  <div>
    <a class="skip" href="#main">{{ $t('a11y.skip') }}</a>
    <SiteHeader />
    <slot />
    <SiteFooter />
  </div>
</template>
