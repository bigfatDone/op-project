import loadScript from '@/helper/loadScript'
import { inBrowser } from '@/helper/env'
import { shallowRef, onMounted, ref } from 'vue-demi'
import EVENT_TYPE from './event'

export function useAmapJsApi(options = {}) {
  const { elIds = {}, mapConfig = {}, plugins = [], callback } = options
  const { container: containerElId, search: searchElId } = elIds
  if (!containerElId) {
    throw new Error('必须传入地图容器id')
  }

  // mapInst
  const map = shallowRef(null)
  let AMap = null

  // handler
  const geocoder = ref(null)
  const autoComplete = ref(null)
  const marker = ref(null)
  const markerList = ref([])

  // data
  const location = ref({
    address: '',
    lnglat: null,
    regeocode: {},
    localCity: {}
  })

  const config = {
    zoom: 11,
    ...mapConfig
  }

  if (inBrowser) {
    window._AMapSecurityConfig = {
      securityJsCode: '84d429a2ddf02b70bee754263757e3a8'
    }
  }

  /**
   * 初始化地图
   */
  async function initMap() {
    if (!inBrowser) {
      return
    }
    if (!window.AMapLoader) {
      await loadScript('https://webapi.amap.com/loader.js')
    }
    AMap = await window.AMapLoader.load({
      key: '22cbea3b00cb73af8c1a75567377fbf0',
      version: '2.0',
      plugins: ['AMap.Marker']
    })
    map.value = new AMap.Map(containerElId, config)
    map.value.on('click', function (ev) {
      setSingleMarker(ev.lnglat)
    })
    // 加载插件
    const _plugins = ['AMap.Geocoder', 'AMap.CitySearch', 'AMap.Geolocation', 'AMap.AutoComplete']
    _plugins.push(...plugins)
    AMap.plugin(_plugins, async () => {
      geocoder.value = new AMap.Geocoder({
        city: ''
      })
      const { city } = await getLocalCity()

      autoCompleteInit(city)
    })
  }

  /**
   * 设置单个marker
   * @param {*} lnglat 经纬度对象
   * @param {*} customAddress 自定义地址
   */
  const setSingleMarker = async (lnglat, customAddress) => {
    const _lnglat = translateLnglat(lnglat)
    if (marker.value) {
      map.value.remove(marker.value)
    }
    await getAddressByLnglat(_lnglat)
    if (customAddress) {
      location.value.address = customAddress
    }
    marker.value = new AMap.Marker({
      position: _lnglat,
      title: location.value.address
    })
    map.value.add(marker.value)
    setMarkerText(location.value.address)
    handleCallback(EVENT_TYPE.SET_MARKER)
  }

  /**
   * 根据经纬度获取地址
   * @param {*} lnglat
   * @returns
   */
  const getAddressByLnglat = (lnglat) => {
    return new Promise((resolve, reject) => {
      geocoder.value.getAddress(lnglat, (status, result) => {
        if (status === 'complete' && result.info === 'OK') {
          location.value.regeocode = result.regeocode
          location.value.address = result.regeocode.formattedAddress
          location.value.lnglat = lnglat
          resolve(location.value)
        } else {
          reject(result)
        }
      })
    })
  }

  const setCenter = (lnglat, zoom = 16) => {
    const _lnglat = translateLnglat(lnglat)
    map.value.setCenter(_lnglat)
    map.value.setZoom(zoom)
  }

  // 设置窗口信息
  function setMarkerText(text) {
    let content = `
    <div style="background-color: #fc9153;color:#fff;padding:0 5px;">
      <p>${text}</p>
    <div>
  `
    let infoWindow = new AMap.InfoWindow({
      isCustom: true,
      content: content,
      offset: new AMap.Pixel(16, -50)
    })
    infoWindow.open(map.value, marker.value.getPosition())
  }

  function getLocalCity() {
    return new Promise((resolve, reject) => {
      const citySerach = new AMap.CitySearch()
      citySerach.getLocalCity((status, result) => {
        if (status === 'complete' && result.info === 'OK') {
          location.value.localCity = {
            city: result.city,
            province: result.province,
            adcode: result.adcode,
            rectangle: result.rectangle
          }
          resolve({
            city: result.city,
            province: result.province,
            adcode: result.adcode,
            rectangle: result.rectangle
          })
        } else {
          reject(result)
        }
      })
    })
  }

  function autoCompleteInit(city) {
    autoComplete.value = new AMap.AutoComplete({
      city: city,
      input: searchElId
    })
    if (searchElId) {
      autoComplete.value.on('select', async (data) => {
        const { poi } = data
        await setSingleMarker(poi.location, poi.address)
        setCenter(poi.location)
        handleCallback(EVENT_TYPE.AUTO_COMPLETE_SELECT)
      })
    }
  }

  function handleCallback(event) {
    if (callback) {
      callback(event)
    }
  }

  function translateLnglat(val) {
    if (Array.isArray(val)) {
      return new AMap.LngLat(val[0], val[1])
    } else {
      return val
    }
  }

  return {
    EVENT_TYPE,

    map,
    AMap,
    autoComplete,
    geocoder,
    location,
    marker,

    setSingleMarker,
    getAddressByLnglat,
    initMap,
    setCenter,
    translateLnglat
  }
}
