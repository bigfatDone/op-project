<script setup lang="ts">
import { ElLoading } from 'element-plus'
import qs from 'qs'
import WujieVue from 'wujie-vue3'
import { appCode, asspFrontUrl } from '/@/config/app.config'
import { useRoutesStore } from '/@/store/modules/routes.ts'
import { useTempCashStore } from '/@/store/modules/tempCash.ts'
import { getOauth2AccessToken } from '/@/utils/query.ts'
import { isExternal } from '/@/utils/validate.ts'
const routesStore = useRoutesStore()
const tempCashStore = useTempCashStore()
const { getRoutes: routes, getRoutesJSON: routesJSON } = storeToRefs(routesStore)
const { getTempCash } = tempCashStore
const fetch = ref(false)
const url = ref(asspFrontUrl)
const subUrl = ref(asspFrontUrl)
const route: VabRouteRecord = useRoute() as VabRouteRecord
const router = useRouter()
const unwatch = ref<any>(null)
const loading = ref<any>(null)

onMounted(() => {
  unwatch.value = watch(
    route,
    (val) => {
      const subAppRoute = { ...val.meta?.subAppRoute, query: route.query }
      console.log('-------------------subAppRoute', subAppRoute)
      WujieVue.bus.$emit('route-change', subAppRoute)
    },
    { immediate: true, deep: true }
  )

  WujieVue.bus.$on('sub-route-change', (...args: any[]) => {
    console.log(`sub-route-change:::::::::::${route.meta.title}`, args)
    loading.value?.close()
  })
})

onUnmounted(() => {
  if (unwatch.value) {
    unwatch.value()
  }
})

const currentRouteIsExternal = computed(() => {
  return route.meta && route.meta?.subAppRoute?.path && isExternal(route.meta?.subAppRoute?.path as string)
})
const uri = computed(() => {
  // if(route.meta && route.meta.path && isExternal(route.meta.path as string)) {
  //   return route.meta.path + '?token=' + getOauth2AccessToken()
  // }
  const toRoute = getTempCash(route.query.routeId as string)
  if (toRoute && route.query.routeId) {
    const _url = new URLSearchParams(toRoute.query)
    return `${url.value}${toRoute.path}?${_url.toString()}`
  }
  const path = route.meta?.subAppRoute?.path || ''
  return `${subUrl.value}${path}?${qs.stringify(route.query)}`
})

function beforeLoad(...args: any[]) {
  loading.value = ElLoading.service({
    lock: true,
    text: 'Loading...',
    background: 'rgba(0, 0, 0, 0.1)',
  })
  console.log('beforeLoad', args)
  setTimeout(() => {
    loading.value?.close()
  }, 2500)
}

function beforeMount(...args: any[]) {
  console.log('beforeMount', args)
}

function afterMount(...args: any[]) {
  loading.value?.close()
  console.log('afterMount', args)
}
function beforeUnmount(...args: any[]) {
  console.log('beforeUnmount', args)
}
function afterUnmount(...args: any[]) {
  console.log('afterUnmount', args)
}

const props = ref({
  jump: (route: any) => {
    router.push(route)
    console.log(routesJSON)
  },
  'Oauth2-AccessToken': getOauth2AccessToken(),
  routes,
  routesJSON,
  push: route.query.push || '0',
})
</script>

<template>
  <div style="width: calc(100vw - 308px)">
    <el-scrollbar style="height: calc(100vh - 112px)">
      <iframe
        v-if="currentRouteIsExternal"
        border="0"
        :src="uri as string"
        style="width: 100%; height: calc(100vh - 148px); border: none"
      ></iframe>
      <wujie-vue
        v-else
        :after-mount="afterMount"
        :after-unmount="afterUnmount"
        :alive="true"
        :before-load="beforeLoad"
        :before-mount="beforeMount"
        :before-unmount="beforeUnmount"
        :fetch="fetch"
        height="100%"
        :name="appCode"
        :props="props"
        :sync="true"
        :url="uri"
        width="100%"
      />
    </el-scrollbar>
  </div>
</template>
