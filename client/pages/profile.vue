<template>
  <div class=“flex-1 flex items-center justify-center p-4”>
    <div class=“bg-white rounded-xl shadow-md border border-slate-200 max-w-md w-full overflow-hidden”>
      <div class=“h-24 bg-msu-maroon”></div>

      <div class=“px-6 pb-8”>
        <p v-if=“loading” class=“pt-6 text-sm text-slate-500”>Loading your profile...</p>

        <div v-else-if=“error” class=“mt-6 text-sm text-red-700”>
          <p>{{ error }}</p>
          <button class=“mt-3 px-4 py-2 bg-msu-maroon text-white rounded-lg” @click=“loadProfile”>
            Retry
          </button>
        </div>

        <div v-else class=“-mt-12 flex flex-col items-center text-center”>
          <img
            v-if=“authStore.user?.avatarUrl”
            :src=“authStore.user.avatarUrl”
            alt=“Profile picture”
            class=“w-24 h-24 rounded-full object-cover ring-4 ring-white”
          />
          <div
            v-else
            class=“w-24 h-24 rounded-full bg-msu-gold text-msu-maroon ring-4 ring-white flex items-center justify-center text-3xl font-bold”
          >
            {{ initials }}
          </div>
          <h2 class=“mt-3 text-xl font-bold text-slate-800”>{{ authStore.displayName }}</h2>
          <p class=“text-sm text-slate-600”>{{ authStore.user?.email || ‘Not provided’ }}</p>
          <p class=“mt-1 text-xs font-bold uppercase bg-msu-gold px-3 py-1 rounded-full”>
            {{ authStore.user?.role || ‘Not provided’ }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang=“ts”>
import { computed, onMounted, ref } from ‘vue’;
import { useAuthStore } from ‘../stores/auth’;

definePageMeta({ middleware: ‘auth’ });

const authStore = useAuthStore();
const config = useRuntimeConfig();
const loading = ref(true);
const error = ref(‘’);

const initials = computed(() => {
  const user = authStore.user;
  return ((user?.firstName?.[0] ?? ‘’) + (user?.lastName?.[0] ?? ‘’)).toUpperCase() || ‘?’;
});

async function loadProfile() {
  loading.value = true;
  error.value = ‘’;
  try {
    const token = authStore.token || localStorage.getItem(‘msu_lalan_token’);
    const response = await fetch(`${config.public.apiBaseUrl}/auth/me`, {
      headers: { Authorization: Bearer ${token} },
      credentials: ‘include’,
    });
    if (!response.ok) throw new Error();
    authStore.setUser((await response.json()).data);
  } catch {
    error.value = ‘We could not load your profile. Please try again.’;
  } finally {
    loading.value = false;
  }
}

onMounted(loadProfile);
</script>