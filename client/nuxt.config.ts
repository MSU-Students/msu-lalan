// https://nuxt.com/docs/api/configuration/nuxt-config
import clientPackage from './package.json';
import { MAP_TILE_CACHE_NAME } from './utils/map-tile-cache';

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
  ],

  css: [
    'leaflet/dist/leaflet.css',
  ],

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api/v1',
      mapDefaultLat: 8.0035,
      mapDefaultLng: 124.2621,
      mapDefaultZoom: 16,
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'MSU Lalan - Campus Navigation & Directory',
      short_name: 'MSU Lalan v' + clientPackage.version, 
      description: 'Mindanao State University Main Campus Geospatial Wayfinding & Directory System',
      theme_color: '#800000',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait-primary',
      icons: [
        {
          src: '/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
    },
    workbox: {
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      runtimeCaching: [
        {
          urlPattern: ({ request, url }) => request.mode === 'navigate' && url.pathname === '/',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'app-shell-cache',
            networkTimeoutSeconds: 3,
            expiration: {
              maxEntries: 1,
              maxAgeSeconds: 60 * 60 * 24,
            },
          },
        },
        {
          urlPattern: /^https:\/\/[a-c]\.tile\.openstreetmap\.org\/.*/i,
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: MAP_TILE_CACHE_NAME,
            expiration: {
              maxEntries: 1000,
              maxAgeSeconds: 60 * 60 * 24 * 15,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
    },
    client: {
      installPrompt: true,
    },
  },
});
