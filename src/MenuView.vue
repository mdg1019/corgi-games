<script setup lang="ts">
</script>

<template>
  <main class="menu">
    <section class="card">
      <p class="eyebrow">Card Lounge</p>
      <h1 class="title">Choose Your Table</h1>
      <p class="subtitle">Pick a game to start playing.</p>
      <div class="actions">
        <RouterLink class="action" to="/cribbage">Cribbage</RouterLink>
        <RouterLink class="action" to="/klondike">Klondike</RouterLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Source+Sans+3:wght@400;600&display=swap');

:global(body) {
  margin: 0;
  background: radial-gradient(circle at top, #1f3c2c, #0b1914 60%);
  color: #f5f2e9;
  font-family: 'Source Sans 3', 'Gill Sans', sans-serif;
}

.menu {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
}

.card {
  width: min(520px, 92vw);
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 32px;
  display: grid;
  gap: 16px;
  text-align: center;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font-size: 0.7rem;
  color: #f7d37a;
  margin: 0;
}

.title {
  margin: 0;
  font-size: clamp(1.8rem, 3vw, 2.4rem);
  font-family: 'Cinzel', serif;
}

.subtitle {
  margin: 0;
  color: #e7ddc6;
}

.actions {
  display: grid;
  gap: 12px;
  margin-top: 8px;
}

.action {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 12px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: #2f6f4f;
  color: #ffffff;
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.action:hover {
  filter: brightness(1.05);
}

.action:focus {
  outline: 2px solid #f7d37a;
  outline-offset: 2px;
}
</style>
