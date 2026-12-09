<template>
  <div class="w-full flex flex-1 flex-col gap-3 min-h-[420px]">
    <div
      class="rounded-lg border px-3 py-2 text-xs"
      :class="isOnline ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-900'"
      role="status"
      aria-live="polite"
    >
      <p class="font-semibold">{{ isOnline ? 'Online' : 'Offline' }}</p>
      <p v-if="cacheStatusError">{{ cacheStatusError }}</p>
      <p v-else-if="!serviceWorkerControlled">
        Offline tile caching is not active on this page. Use the production preview over localhost or HTTPS, then reload after the service worker installs.
      </p>
      <p v-else-if="cachedTileCount === 0">
        No map tiles are cached yet. Browse the map while online; only areas you have viewed are available offline.
      </p>
      <p v-else>{{ cachedTileCount }} map tiles cached. Previously viewed areas can render offline; uncached areas may be blank.</p>
      <p v-if="tileLoadErrors > 0" class="mt-1">
        Some tiles could not load. If offline, those areas may not be cached; reconnect and view them to cache them.
      </p>
    </div>
    <div
      ref="mapContainer"
      class="w-full flex-1 rounded-lg border border-slate-200 bg-slate-100 relative min-h-[420px] overflow-hidden z-10"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  LatLngBoundsExpression,
  Map as LeafletMapInstance,
} from 'leaflet';
import { getMapTileCacheStatus } from '../utils/map-tile-cache';
import type { CampusMapMarker, MapCoordinates } from '~/types';

const MSU_MAIN_BOUNDS: LatLngBoundsExpression = [
  [7.9905, 124.2545],
  [8.0075, 124.269],
];

const props = defineProps<{
  center: MapCoordinates;
  zoom: number;
  markers: CampusMapMarker[];
}>();

const emit = defineEmits<{
  'center-change': [center: MapCoordinates];
  'zoom-change': [zoom: number];
}>();

const mapContainer = ref<HTMLDivElement | null>(null);
let mapInstance: LeafletMapInstance | null = null;
let resizeObserver: ResizeObserver | null = null;

const isOnline = ref(true);
const serviceWorkerControlled = ref(false);
const cachedTileCount = ref(0);
const tileLoadErrors = ref(0);
const cacheStatusError = ref('');
let cacheStatusTimer: ReturnType<typeof setTimeout> | undefined;

const handleResize = () => {
  mapInstance?.invalidateSize({ pan: false });
  if (mapInstance) {
    mapInstance.setMinZoom(mapInstance.getBoundsZoom(MSU_MAIN_BOUNDS));
  }
};

const refreshTileCacheStatus = async () => {
  try {
    const cacheStorage = typeof window !== 'undefined' ? window.caches : undefined;
    const status = await getMapTileCacheStatus(
      typeof navigator !== 'undefined'
        ? navigator.serviceWorker?.controller ?? null
        : null,
      cacheStorage,
    );

    serviceWorkerControlled.value = status.serviceWorkerControlled;
    cachedTileCount.value = status.tileCount;
    cacheStatusError.value = '';
  } catch (error) {
    console.error('Unable to inspect the offline map tile cache.', error);
    cacheStatusError.value =
      'Unable to inspect the offline map cache. Check browser storage permissions and reload.';
  }
};

const scheduleTileCacheStatusRefresh = () => {
  if (cacheStatusTimer) clearTimeout(cacheStatusTimer);
  cacheStatusTimer = setTimeout(refreshTileCacheStatus, 500);
};

const updateNetworkStatus = () => {
  isOnline.value = navigator.onLine;
};

onMounted(async () => {
  isOnline.value = navigator.onLine;
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      refreshTileCacheStatus,
    );
  }
  void refreshTileCacheStatus();

  const { default: L } = await import('leaflet');
  const container = mapContainer.value;
  if (!container) return;

  const map = L.map(container, {
    maxBounds: MSU_MAIN_BOUNDS,
    maxBoundsViscosity: 1,
  });
  mapInstance = map;
  map.setMinZoom(map.getBoundsZoom(MSU_MAIN_BOUNDS));
  map.setView(
    [props.center.lat, props.center.lng],
    props.zoom,
  );

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  })
    .on('tileload', scheduleTileCacheStatusRefresh)
    .on('tileerror', () => {
      tileLoadErrors.value += 1;
    })
    .addTo(map);

  props.markers.forEach((marker) => {
    L.marker(marker.coords)
      .addTo(map)
      .bindPopup(`<b>${marker.name}</b><br><span style="font-size: 11px; color: #666;">${marker.category}</span>`);
  });

  map.on('zoomend', () => emit('zoom-change', map.getZoom()));
  map.on('moveend', () => {
    const center = map.getCenter();
    emit('center-change', { lat: center.lat, lng: center.lng });
  });

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
  } else {
    window.addEventListener('resize', handleResize);
  }
});

watch(
  () => [props.center.lat, props.center.lng, props.zoom] as const,
  ([lat, lng, zoom]) => {
    if (!mapInstance) return;

    const currentCenter = mapInstance.getCenter();
    if (currentCenter.lat !== lat || currentCenter.lng !== lng || mapInstance.getZoom() !== zoom) {
      mapInstance.setView([lat, lng], zoom);
    }
  },
);

function focusAnchor(anchor: CampusMapMarker) {
  mapInstance?.flyTo(anchor.coords, 18, { duration: 1.2 });
}

defineExpose({ focusAnchor });

onBeforeUnmount(() => {
  window.removeEventListener('online', updateNetworkStatus);
  window.removeEventListener('offline', updateNetworkStatus);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.removeEventListener(
      'controllerchange',
      refreshTileCacheStatus,
    );
  }

  if (cacheStatusTimer) clearTimeout(cacheStatusTimer);
  resizeObserver?.disconnect();
  window.removeEventListener('resize', handleResize);
  mapInstance?.remove();
  mapInstance = null;
});
</script>
