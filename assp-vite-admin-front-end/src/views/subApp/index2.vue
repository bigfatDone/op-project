<script setup lang="ts">
import {getOauth2AccessToken} from "/@/utils/query.ts";
import {useRoutesStore} from "/@/store/modules/routes.ts";
import WujieVue from "wujie-vue3";
import {ElLoading} from "element-plus";
const routesStore = useRoutesStore()
const { getRoutes: routes } = storeToRefs(routesStore)

const fetch = ref(false)
const url = ref(import.meta.env.VITE_APP_SUB_APP_ASSP)
const route = useRoute()
const { query } = route
const props = {
  "Oauth2-AccessToken": getOauth2AccessToken(),
  routes,
  push: query.push || "0"
}
const loading = ref<any>(null)
const uri = computed(() => {
  const  _url = new URLSearchParams(JSON.parse(<string>query.query))
  return `${url.value}${query.path}?${_url.toString()}`
})

onMounted(() => {
//   watch(route, function (val) {
//     console.log('route.path', val)
//     WujieVue.bus.$emit('route-change', val)
//   }, { immediate: true, deep: true })
//
  WujieVue.bus.$on("sub-route-change", function (name: string, path: string) {
    console.log("sub-route-change:::::::::::", ...arguments)
    loading.value?.close();
  });
})


function beforeLoad() {
  loading.value = ElLoading.service({
    lock: true,
    text: 'Loading...',
    background: 'rgba(0, 0, 0, 0.1)'
  });
  console.log('beforeLoad', ...arguments);
}
function beforeMount() {

  console.log(...arguments);
}
function afterMount() {

  console.log(...arguments);
}
function beforeUnmount() {

  console.log(...arguments);
}
function afterUnmount() {
  console.log(...arguments);
}
</script>

<template>
  <div style="width: calc(100vw - 308px);height: calc(100vw - 308px)">
    <WujieVue
      width="100%"
      height="100%"
      name="asspSubApp"
      :url="uri"
      :syns="true"
      :fetch="fetch"
      :props="props"
      :beforeLoad="beforeLoad"
      :beforeMount="beforeMount"
      :afterMount="afterMount"
      :beforeUnmount="beforeUnmount"
      :afterUnmount="afterUnmount"
    ></WujieVue>
  </div>
</template>

<style scoped lang="scss">

</style>
