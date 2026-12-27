export default defineNuxtRouteMiddleware(() => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem('msu_lalan_token')) {
    return navigateTo('/login');
  }
});