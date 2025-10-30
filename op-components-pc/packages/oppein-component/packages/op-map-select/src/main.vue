<template>
  <div class="addressPosition">
    <div
      id="amapContainer"
      :style="{
        height: height
      }"
    ></div>
    <div class="search">
      <op-address-input v-model="keywords" :auto-hide-after-blur="100" clearable @change="addressChange" />
    </div>
  </div>
</template>
<script>
import { defineComponent, onMounted, ref } from 'vue-demi'
import { useAmapJsApi, EVENT_TYPE } from '@/hooks/useAmap/index'
import OpAddressInput from '~pkg/op-address-input/index'

export default defineComponent({
  name: 'OpMap',
  props: {
    lnglat: {
      type: [Array, null]
    },
    address: {
      type: String
    },
    height: {
      type: String,
      default: '500px'
    }
  },
  setup(props, { emit }) {
    const keywords = ref('')
    const { map, location, initMap, setSingleMarker, setCenter } = useAmapJsApi({
      elIds: {
        container: 'amapContainer'
      },
      callback: handleEvent
    })
    function handleEvent(event) {
      if (event === EVENT_TYPE.SET_MARKER) {
        emit('set-marker', location.value)
      }
    }

    async function addressChange(val) {
      await setSingleMarker(val.location.split(','), val.formatAddress)
      setCenter(val.location.split(','))
    }

    onMounted(() => {
      initMap().then(async () => {
        if (props.lnglat && props.lnglat[0] && props.lnglat[1]) {
          await setSingleMarker(props.lnglat, props.address)
          setCenter(props.lnglat)
        }
      })
    })

    return {
      map,
      keywords,
      addressChange
    }
  }
})
</script>
<style lang="postcss" scoped>
.addressPosition {
  position: relative;
  .search {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 480px;
  }
}
</style>
<style>
.amap-sug-result {
  z-index: 3000;
}
</style>
