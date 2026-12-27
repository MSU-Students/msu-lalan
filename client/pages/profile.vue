<template>
  <div class="flex-1 flex items-center justify-center p-4 bg-slate-100">
    <div class="bg-white rounded-2xl shadow-lg border border-slate-200 max-w-md w-full overflow-hidden">
      <div class="h-28 bg-gradient-to-r from-msu-maroon to-red-900"></div>

      <div class="px-6 pb-8">
        <p v-if="loading" class="pt-6 text-center text-sm text-slate-500">Loading your profile...</p>

        <div v-else-if="error" class="pt-6 text-center text-sm text-red-700">
          <p>{{ error }}</p>
          <button class="mt-3 px-4 py-2 bg-msu-maroon text-white rounded-lg" @click="loadProfile">
            Retry
          </button>
        </div>

        <div v-else>
          <div class="-mt-14 flex flex-col items-center text-center">
            <img
              v-if="authStore.user?.avatarUrl"
              :src="authStore.user.avatarUrl"
              alt="Profile picture"
              class="w-28 h-28 rounded-full object-cover ring-4 ring-white shadow-md"
            />
            <div
              v-else
              class="w-28 h-28 rounded-full bg-msu-gold text-msu-maroon ring-4 ring-white shadow-md flex items-center justify-center text-4xl font-bold"
            >
              {{ initials }}
            </div>
            <h2 class="mt-4 text-2xl font-bold text-slate-800">{{ authStore.displayName }}</h2>
          </div>

          <dl class="mt-6 divide-y divide-slate-100 text-sm">
            <div class="flex justify-between py-3">
              <dt class="text-slate-500">Email</dt>
              <dd class="font-medium text-slate-800">{{ authStore.user?.email || 'Not provided' }}</dd>
            </div>
            <div class="flex justify-between py-3">
              <dt class="text-slate-500">Role</dt>
              <dd>
                <span class="px-3 py-1 rounded-full bg-msu-gold text-xs font-bold uppercase">
                  {{ authStore.user?.role || 'Not provided' }}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '../stores/auth';

definePageMeta({ middleware: 'auth' });

const authStore = useAuthStore();
const config = useRuntimeConfig();
const loading = ref(true);
const error = ref('');

const initials = computed(() => {
  const user = authStore.user;
  const first = user?.firstName?.[0] ?? '';
  const last = user?.lastName?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
});

async function loadProfile() {
  loading.value = true;
  error.value = '';
  try {
    const token = authStore.token || localStorage.getItem('msu_lalan_token');
    const response = await fetch(config.public.apiBaseUrl + '/auth/me', {
      headers: { Authorization: 'Bearer ' + token },
      credentials: 'include',
    });
    if (!response.ok) throw new Error();
    authStore.setUser((await response.json()).data);
  } catch {
    error.value = 'We could not load your profile. Please try again.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProfile);
</script>