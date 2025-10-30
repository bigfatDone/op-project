import loadScript from './loadScript'

class AmapApi {
  constructor(config = {}) {
    const {
      url = 'https://webapi.amap.com/maps',
      key = '598afbec2986aba6f01283bada8df8ee',
      version = '1.4.15',
      latlng = [116.397428, 39.90923],
    } = config
    // 高德api对象
    this.amap = null
    // 地图对象
    this.map = null
    // 默认经纬度
    this.latlng = latlng
    // 配置
    this.conf = {
      AMapUrl: url,
      AMapKey: key,
      AMapVersion: version,
      host: `${window.location.protocol}//${window.location.host}`,
    }
    // 自定义图标
    this.markers = []
    // 导航数据
    this.naviData = null
    // 当前城市
    this.currentCity = '北京'
  }

  /**
   * @description 初始化高德地图js
   * @date 2021-04-19
   * @memberof AmapApi
   */
  async initMap() {
    const url = `${this.conf.AMapUrl}?v=${this.conf.AMapVersion}&key=${this.conf.AMapKey}`
    await loadScript(url, true)
    console.log('amapApi:Promise')
    this.startMap()
  }

  /**
   * @description 地图初始化
   * @date 2021-04-19
   * @memberof AmapApi
   */
  startMap() {
    this.amap = window.AMap
    const map = new this.amap.Map('amapBox', {
      center: this.latlng,
      zoom: 11,
    })
    console.log('高德地图-初始化成功')
    this.map = map
  }

  /**
   * @description 删除市、县二字
   * @date 2021-04-19
   * @param {*} str
   * @returns
   * @memberof AmapApi
   */
  tsCity(str) {
    const lastStr = str.substr(str.length - 1)
    if ((lastStr === '市' || lastStr === '县' || lastStr === '区') && str.length > 2) {
      str = str.slice(0, -1)
    }
    return str
  }
  /**
   * @description 设置城市
   * @date 2021-04-19
   * @param {*} city
   * @memberof AmapApi
   */
  setCity(city) {
    this.map.setCity(city)
    this.map.setZoom(11)
  }

  /**
   * @description geo定位
   * @date 2021-04-19
   * @returns
   * @memberof AmapApi
   */
  geoLocation() {
    return new Promise((resolve, reject) => {
      this.map.plugin('AMap.Geolocation', () => {
        const geo = new this.amap.Geolocation({
          enableHighAccuracy: true, // 是否使用高精度定位，默认:true
          timeout: 10000, // 超过10秒后停止定位，默认：无穷大
          noGeoLocation: 0,
          maximumAge: 0,
          buttonOffset: new this.amap.Pixel(10, 20), // 定位按钮与设置的停靠位置的偏移量，默认：Pixel(10, 20)
          zoomToAccuracy: true, // 定位成功后调整地图视野范围使定位位置及精度范围视野内可见，默认：false
          buttonPosition: 'RB',
          extensions: 'all',
        })
        this.map.addControl(geo)
        geo.getCurrentPosition()
        this.amap.event.addListener(geo, 'complete', (data) => {
          console.log('定位成功')
          console.log(`${JSON.stringify(data.position)},是否经过偏移：${data.isConverted}`)
          if (data.accuracy) {
            console.log(`精度：${data.accuracy}米`)
          }
          const geoLocal = {
            location: {
              lat: data.position.lat,
              lng: data.position.lng,
            },
            formattedAddress: data.formattedAddress,
            adcode: data.addressComponent ? data.addressComponent.adcode : '',
            addressComponent: data.addressComponent,
            cityName: this.tsCity(data.addressComponent.city),
          }
          this.currentCity = this.tsCity(data.addressComponent.city)
          resolve(geoLocal)
        })
        this.amap.event.addListener(geo, 'error', (error) => {
          console.log('定位失败')
          console.error(error)
          reject(error)
        })
      })
    })
  }

  /**
   * @description h5 geoLocation
   * @date 2021-04-19
   * @returns
   * @memberof AmapApi
   */
  geoH5() {
    return new Promise((resolve, reject) => {
      if (window.plus && window.plus.geolocation) {
        window.plus.geolocation.getCurrentPosition(
          (res) => {
            console.log('navigator.geolocation success.', res)
            resolve(res)
          },
          (error) => {
            console.log('navigator.geolocation fail.', error)
            reject(error)
          }
        )
      } else {
        console.log('navigator.geolocation is not supported by this browser.')
        reject({
          message: '原生定位失败',
        })
      }
    })
  }

  /**
   * @description 定位到当前城市
   * @date 2021-04-29
   * @returns
   * @memberof AmapApi
   */
  getLocalCity() {
    return new Promise((resolve, reject) => {
      this.amap.plugin('AMap.CitySearch', () => {
        const citySearch = new this.amap.CitySearch()
        citySearch.getLocalCity(async (state, result) => {
          if (state === 'complete' && result && result.info === 'OK' && result.city && result.bounds) {
            const { city, bounds } = result
            this.setCity(city)
            const cityStr = this.tsCity(city)
            const cityBounds = bounds
            this.map.setBounds(cityBounds)
            this.getLocation(cityStr, cityStr)
              .then((val) => {
                resolve(val)
              })
              .catch((error) => {
                reject(error)
              })
          }
        })
        this.amap.event.addListener(citySearch, 'error', (res) => {
          reject(res)
        })
      })
    })
  }

  /**
   * @description 地址转经纬度
   * @date 2021-04-29
   * @param {String} cityStr 城市名称
   * @param {String} addr 地址字符串
   * @memberof AmapApi
   */
  geoGetLocation(cityStr, addr) {
    return new Promise((resolve, reject) => {
      this.amap.plugin('AMap.Geocoder', () => {
        const geoCoder = new this.amap.Geocoder({
          cityStr,
        })
        geoCoder.getLocation(addr, (status, result) => {
          if (status === 'complete' && result.info === 'OK') {
            const { geocodes } = result
            geocodes[0].cityName = this.tsCity(geocodes[0].addressComponent.city)
            resolve(geocodes[0])
          } else {
            reject(result)
          }
        })
      })
    })
  }

  /**
   * @description 经纬度转地址
   * @date 2021-04-29
   * @param {String} cityStr 城市名称
   * @param {Array<Number>} lnglat 经纬度数组
   * @memberof AmapApi
   */
  geoGetAddress(cityStr, lnglat) {
    return new Promise((resolve, reject) => {
      this.amap.plugin('AMap.Geocoder', () => {
        const geoCoder = new this.amap.Geocoder({
          cityStr,
        })
        geoCoder.getAddress(lnglat, (status, result) => {
          if (status === 'complete' && result.info === 'OK') {
            const { regeocode } = result
            regeocode.cityName = this.tsCity(regeocode.addressComponent.city)
            resolve(regeocode)
          } else {
            reject(result)
          }
        })
      })
    })
  }

  /**
   * @description 添加缩放等控件
   * @date 2021-04-29
   * @memberof AmapApi
   */
  toolBar() {
    this.amap.plugin(['AMap.ToolBar'], () => {
      const _toolBar = new this.amap.ToolBar()
      this.map.addControl(_toolBar)
    })
  }

  /**
   * @description 导航 - 路线规划
   * @date 2021-04-29
   * @param {*} payload
   * @param from 起点经纬度，如138.000000,53.0000000
   * @param to 终点经纬度，如138.000000,53.0000000
   * @returns
   * @memberof AmapApi
   */
  navigate(payload) {
    let { from, to, src = 'oppein.com', mode = 'car', policy = 0, coordinate = 'gaode' } = payload
    let url = 'https://uri.amap.com/navigation'
    if (!from || !to) {
      return ''
    }
    from += ',startpoint'
    to += ',endpoint'
    url = `${url}?from=${from}&to=${to}&mode=${mode}&policy=${policy}&src=${src}&coordinate=${coordinate}&callnative=1`
    return url
  }

  /**
   * @description 删除自定义位置图标
   * @date 2021-04-30
   * @memberof AmapApi
   */
  removeMarker() {
    this.map.remove(this.markers)
    this.markers = []
  }

  /**
   * @description
   * @date 2021-04-30
   * @param {Array<number>} lnglat
   * @param {Object} iconConfig
   * @memberof AmapApi
   */
  addAddressMarker(lnglat, label, iconConfig) {
    const { img, size = 40, times = 1 } = iconConfig
    const marker = new this.amap.Marker({
      position: lnglat,
      icon: new this.amap.Icon({
        size: new this.amap.Size(size * times, size * times),
        image: img,
      }),
    })
    // 设置marker的label标签
    marker.setLabel({
      offset: new this.amap.Pixel(40, 10),
      content: label,
    })
    this.markers.push(marker)
    this.map.add(marker)
    // 鼠标点击marker弹出自定义载体窗口
    return new Promise((resolve) => {
      this.amap.event.addListener(marker, 'click', () => {
        resolve()
      })
    })
  }

  /**
   * @description 驾车规划线
   * @date 2021-04-30
   * @param {*} startLngLat 起点坐标
   * @param {*} endLngLat 终点坐标
   * @param {*} type 路线类型
   * @memberof AmapApi
   */
  naviDriving(startLngLat, endLngLat, type) {
    if (this.naviData) this.naviData.clear()
    this.amap.plugin('AMap.Driving', () => {
      let _type
      switch (type) {
        case 'LEAST_FEE':
          _type = this.amap.DrivingPolicy.LEAST_FEE
          break
        case 'LEAST_DISTANCE':
          _type = this.amap.DrivingPolicy.LEAST_DISTANCE
          break
        case 'REAL_TRAFFIC':
          _type = this.amap.DrivingPolicy.REAL_TRAFFIC
          break
        default:
          _type = this.amap.DrivingPolicy.LEAST_TIME
          break
      }
      const driving = new this.amap.Driving({
        map: this.map,
        policy: _type,
      })
      driving.search(startLngLat, endLngLat, (status, result) => {
        console.log(status)
        console.log(result)
      })
      this.naviData = driving
    })
  }

  /**
   * @description 公交规划线
   * @date 2021-04-30
   * @param {*} startLngLat 起点坐标
   * @param {*} endLngLat 终点坐标
   * @param {*} type 路线类型
   * @memberof AmapApi
   */
  naviTransfer(startLngLat, endLngLat, type) {
    this.amap.plugin('AMap.Transfer', () => {
      let _type
      switch (type) {
        case 'LEAST_FEE':
          _type = this.amap.DrivingPolicy.LEAST_FEE
          break
        case 'LEAST_DISTANCE':
          _type = this.amap.DrivingPolicy.LEAST_DISTANCE
          break
        case 'REAL_TRAFFIC':
          _type = this.amap.DrivingPolicy.REAL_TRAFFIC
          break
        default:
          _type = this.amap.DrivingPolicy.LEAST_TIME
          break
      }
      const drivingOption = {
        map: this.map,
        policy: _type,
        city: this.currentCity,
      }
      const transfer = new this.amap.Transfer(drivingOption)
      transfer.search(startLngLat, endLngLat, (status, result) => {
        console.log(status)
        console.log(result)
      })
    })
  }
}

export default new AmapApi()
