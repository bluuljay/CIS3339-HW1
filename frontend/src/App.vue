<script setup>
import AppHeader from './components/AppHeader.vue';
import ToastList from './components/ToastList.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container" tabindex="-1">
    <RouterView />
  </main>
  <footer class="footer">
    <div class="container">CIS 3339 &middot; Student Management System &middot; Vue 3 + Express + MongoDB</div>
  </footer>
  <ToastList />
</template>
