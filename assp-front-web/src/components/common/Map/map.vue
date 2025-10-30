<template>
  <div class="addressPosition">
    <div
      id="amapContainer"
      :style="{
        height: height + 'px'
      }"
    ></div>
    <div class="search">
      <input
        id="tipinput"
        v-model="addressSearchValue"
        placeholder="请输入地址"
      />
    </div>
  </div>
</template>
<script>
export default {
  props: {
    /*
     * {locationAddress: '', lng: '', lat: ''}
     */
    initLocation: {
      type: Object,
      default: () => {}
    },
    height: {
      type: String,
      default: "300"
    }
  },
  data() {
    return {
      addressSearchValue: "",
      amap: null,
      form: {
        locationAddress: "",
        lng: "",
        lat: ""
      }
    };
  },
  methods: {
    amapInit(data) {
      console.log("地图初始化", data);
      if (!this.amap) {
        this.amap = new AMap.Map("amapContainer", {
          resizeEnable: true, // 是否监控地图容器尺寸变化
          showIndoorMap: false, // 关闭室内地图
          center: "",
          zoom: 3 // PC上，参数zoom可设范围：[3,18]；
        });
      }
      this.$nextTick(_ => {
        // 如果初始化有地址，则marker到对应的经纬度
        if (data && data.lng && data.lat) {
          this.markerInit({
            title: data.locationAddress || "定位",
            position: [data.lng, data.lat]
          });
        } else {
          this.citySearchInit();
        }
        this.autocompleteInit();
      });
    },
    markerInit(data) {
      // console.log('设置点标记', JSON.stringify(data))
      this.amap.plugin("AMap.Marker", () => {
        this.marker = new AMap.Marker({
          position: data.position,
          title: data.title
        });
        this.amap.setCenter(data.position);
        this.amap.add(this.marker);
        this.amap.setZoom(16);
        if (data.title) {
          this.setInfoWindow({ formattedAddress: data.title });
        } else {
          this.getAddress(data.position);
        }
      });
      AMap.event.addListener(this.amap, "click", clickData => {
        this.form.locationAddress = data.title;
        this.form.lng = clickData.lnglat.lng;
        this.form.lat = clickData.lnglat.lat;
        this.marker.setPosition([clickData.lnglat.lng, clickData.lnglat.lat]);
        this.amap.setZoomAndCenter(16, [
          clickData.lnglat.lng,
          clickData.lnglat.lat
        ]);
        this.getAddress([clickData.lnglat.lng, clickData.lnglat.lat]);
      });
    },
    citySearchInit() {
      this.amap.plugin("AMap.CitySearch", () => {
        let citySearch = new AMap.CitySearch();
        citySearch.getLocalCity((status, result) => {
          if (status === "complete" && result.info === "OK") {
            this.amap.setBounds(result.bounds);
            var currentCenter = this.amap.getCenter();
            this.markerInit({
              title: result.province + result.city || "暂无信息",
              position: currentCenter,
              isCity: true
            });
          } else {
            this.markerInit({
              title: "广东省广州市白云区人和镇欧派家居集团",
              position: ["113.242741", "23.298998"],
              isCity: true
            });
          }
        });
      });
    },
    // 根据经纬度获取定位信息
    getAddress(data) {
      this.amap.plugin("AMap.Geocoder", () => {
        this.geocoder = new AMap.Geocoder({
          city: ""
        });
        this.geocoder.getAddress(data, (status, result) => {
          this.form.locationAddress = "";
          if (status === "complete" && result.info === "OK") {
            this.marker.setTitle(result.regeocode.formattedAddress);
            this.form.locationAddress = result.regeocode.formattedAddress;
            this.setInfoWindow({
              formattedAddress: result.regeocode.formattedAddress
            });
            this.form.lng = data[0];
            this.form.lat = data[1];
            this.$emit("handleMark", this.form);
          } else {
            this.amap.setCenter(["113.242741", "23.298998"]);
            this.marker.setTitle("广东省广州市白云区人和镇欧派家居集团");
          }
        });
      });
    },
    // 设置窗口信息
    setInfoWindow(data) {
      let content = `
      <div style="background-color: var(--primary-color);color:#fff;padding:0 5px;">
        <p>${data.formattedAddress}</p>
      <div>
    `;
      let infoWindow = new AMap.InfoWindow({
        isCustom: true,
        content: content,
        offset: new AMap.Pixel(16, -50)
      });
      infoWindow.open(this.amap, this.marker.getPosition());
    },
    // 实例化Autocomplete
    autocompleteInit() {
      this.amap.plugin("AMap.Autocomplete", () => {
        let autoComplete = new AMap.Autocomplete({
          city: "",
          input: "tipinput"
        });
        autoComplete.search(this.addressSearchValue, (status, result) => {
          console.log("status", status);
          console.log("result", result);
        });
        AMap.event.addListener(autoComplete, "select", data => {
          this.form.locationAddress = "";
          if (data.poi && data.poi.location.lng && data.poi.location.lat) {
            this.marker.setPosition([
              data.poi.location.lng,
              data.poi.location.lat
            ]);
            this.amap.setZoomAndCenter(16, [
              data.poi.location.lng,
              data.poi.location.lat
            ]);
            this.form.locationAddress = data.poi.district + data.poi.name;
            this.setInfoWindow({
              formattedAddress: data.poi.district + data.poi.name
            });
            this.form.lng = data.poi.location.lng;
            this.form.lat = data.poi.location.lat;
            this.getAddress([data.poi.location.lng, data.poi.location.lat]);
          } else {
            this.$message.warning(
              "当前地址定位异常，请选择其他地址或点击地图定位"
            );
          }
        });
      });
    }
  },
  mounted() {
    this.amapInit(this.initLocation);
  }
};
</script>
<style lang="scss" scoped>
.addressPosition {
  position: relative;
  .search {
    position: absolute;
    top: 10px;
    right: 10px;
    input {
      width: 320px;
      font-size: 14px;
      height: 24px;
      line-height: 24px;
    }
  }
}
</style>
<style>
.amap-sug-result {
  z-index: 3000;
}
</style>
