<script setup lang="ts">
import {getOauth2AccessToken} from "/@/utils/query.ts";
import WujieVue from "wujie-vue3";
import {ElLoading} from "element-plus";
import {useRoutesStore} from "/@/store/modules/routes.ts";
import {useTempCashStore} from "/@/store/modules/tempCash.ts";
import {isExternal} from "/@/utils/validate.ts";
import qs from "qs";
import { appCode, subAppPumaUrl } from "/@/config/app.config.ts";
const routesStore = useRoutesStore()
const tempCashStore = useTempCashStore()
const { getRoutes: routes, getRoutesJSON: routesJSON } = storeToRefs(routesStore)
const { getTempCash } = tempCashStore
const fetch = ref(false)
const url = ref(subAppPumaUrl)
const subUrl = ref(subAppPumaUrl)
const route: VabRouteRecord = useRoute() as VabRouteRecord
const router = useRouter()
const unwatch = ref<any>(null)
const loading = ref<any>(null)

onMounted(() => {
  unwatch.value = watch(route, function (val) {
    const subAppRoute = { ...(val.meta?.subAppRoute || {}), query: route.query }
    WujieVue.bus.$emit('route-change', subAppRoute)
  }, { immediate: true, deep: true })

  WujieVue.bus.$on("sub-route-change", function () {
    console.log("sub-route-change:::::::::::"+route.meta.title, ...arguments)
    loading.value?.close();
  });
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
  if(toRoute && route.query.routeId) {
    const  _url = new URLSearchParams(toRoute.query)
    return `${url.value}${toRoute.path}?${_url.toString()}`
  }
  const path = route.meta?.subAppRoute?.path || ""
  return `${subUrl.value}${path}?${qs.stringify(route.query)}`
})

function beforeLoad() {
  loading.value = ElLoading.service({
    lock: true,
    text: 'Loading...',
    background: 'rgba(0, 0, 0, 0.1)'
  });
  console.log('beforeLoad', ...arguments);
  setTimeout(() => {
    loading.value?.close();
  }, 2500);
}

function beforeMount() {
  console.log('beforeMount', ...arguments);
}

function afterMount() {
  loading.value?.close();
  console.log('afterMount', ...arguments);
}
function beforeUnmount() {
  console.log('beforeUnmount', ...arguments);
}
function afterUnmount() {
  console.log('afterUnmount', ...arguments);
}

const props = ref({
  jump: (route: any) => {
    router.push(route);
    console.log(routesJSON);
  },
  "Oauth2-AccessToken": getOauth2AccessToken(),
  routes,
  routesJSON,
  push: route.query.push || "0"
});

</script>

<template>
  <div style="width: calc(100vw - 308px)">
    <el-scrollbar  style="height: calc(100vh - 112px)">
      <iframe :src="uri as string" style="width: 100%; height: calc(100vh - 148px);border: none;" border="0" v-if="currentRouteIsExternal"></iframe>
      <WujieVue
        v-else
        width="100%"
        height="100%"
        :name="appCode"
        :url="uri"
        :sync="true"
        :alive="true"
        :fetch="fetch"
        :props="props"
        :beforeLoad="beforeLoad"
        :beforeMount="beforeMount"
        :afterMount="afterMount"
        :beforeUnmount="beforeUnmount"
        :afterUnmount="afterUnmount"
      ></WujieVue>
    </el-scrollbar>
  </div>
</template>

<style scoped lang="scss">
</style>
