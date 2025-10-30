import loadScript from "./loadScript";

class AmapApi {
  constructor(config = {}) {
    window._AMapSecurityConfig = {
      securityJsCode: "84d429a2ddf02b70bee754263757e3a8"
    };
    const {
      url = "https://webapi.amap.com/maps",
      key = "22cbea3b00cb73af8c1a75567377fbf0", //"9accfeb5ce48c21c775c3064c55146a9",
      version = "1.4.15",
      latlng = [116.397428, 39.90923]
    } = config;
    this.amap = null;
    this.map = null;
    this.latlng = latlng;
    this.conf = {
      AMapUrl: url,
      AMapKey: key,
      AMapVersion: version,
      host: `${window.location.protocol}//${window.location.host}`
    };
  }

  /**
   * @description 初始化高德地图js
   * @date 2021-04-19
   * @memberof AmapApi
   */
  async initMap() {
    const url = `${this.conf.AMapUrl}?v=${this.conf.AMapVersion}&key=${this.conf.AMapKey}`;
    await loadScript(url, true);
    console.log("amapApi:Promise");
    this.startMap();
  }

  /**
   * @description 地图初始化
   * @date 2021-04-19
   * @memberof AmapApi
   */
  startMap() {
    if (!this.amap) {
      this.amap = window.AMap;
      const map = new this.amap.Map("amapBox", {
        center: this.latlng,
        zoom: 11
      });
      console.log("高德地图-初始化成功");
      this.map = map;
    }
  }

  /**
   * @description 删除市、县二字
   * @date 2021-04-19
   * @param {*} str
   * @returns
   * @memberof AmapApi
   */
  tsCity(str) {
    const lastStr = str.substr(str.length - 1);
    if (
      (lastStr === "市" || lastStr === "县" || lastStr === "区") &&
      str.length > 2
    ) {
      str = str.slice(0, -1);
    }
    return str;
  }
  /**
   * @description 设置城市
   * @date 2021-04-19
   * @param {*} city
   * @memberof AmapApi
   */
  setCity(city) {
    this.map.setCity(city);
    this.map.setZoom(11);
  }

  /**
   * @description geo定位
   * @date 2021-04-19
   * @returns
   * @memberof AmapApi
   */
  geoLocation() {
    return new Promise((resolve, reject) => {
      this.map.plugin("AMap.Geolocation", () => {
        const geo = new this.amap.Geolocation({
          enableHighAccuracy: true, // 是否使用高精度定位，默认:true
          timeout: 10000, // 超过10秒后停止定位，默认：无穷大
          noGeoLocation: 0,
          maximumAge: 0,
          buttonOffset: new this.amap.Pixel(10, 20), // 定位按钮与设置的停靠位置的偏移量，默认：Pixel(10, 20)
          zoomToAccuracy: true, // 定位成功后调整地图视野范围使定位位置及精度范围视野内可见，默认：false
          buttonPosition: "RB",
          extensions: "all"
        });
        this.map.addControl(geo);
        geo.getCurrentPosition();
        this.amap.event.addListener(geo, "complete", data => {
          console.log("定位成功");
          console.log(
            `${JSON.stringify(data.position)},是否经过偏移：${data.isConverted}`
          );
          if (data.accuracy) {
            console.log(`精度：${data.accuracy}米`);
          }
          const geoLocal = {
            location: {
              lat: data.position.lat,
              lng: data.position.lng
            },
            formattedAddress: data.formattedAddress,
            adcode: data.addressComponent ? data.addressComponent.adcode : "",
            addressComponent: data.addressComponent,
            cityName: this.tsCity(data.addressComponent.city)
          };
          resolve(geoLocal);
        });
        this.amap.event.addListener(geo, "error", error => {
          console.log("定位失败");
          console.error(error);
          reject(error);
        });
      });
    });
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
          res => {
            console.log("navigator.geolocation success.", res);
            resolve(res);
          },
          error => {
            console.log("navigator.geolocation fail.", error);
            reject(error);
          }
        );
      } else {
        console.log("navigator.geolocation is not supported by this browser.");
        reject({
          message: "原生定位失败"
        });
      }
    });
  }
}

export default new AmapApi();
