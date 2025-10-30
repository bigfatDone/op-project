<template>
  <view>
    <u-modal :show="showModel" title="所属楼盘/城市" @confirm="handleConfirm" showCancelButton @cancel="close()">
      <view class="op-p-b-20">
        <sl-cell title="行政区域" required>
          <text class="op-m-r-20" v-text="cityAddress || '请选择地址'"></text>
          <text class="select-btn" style="color: #2979ff" @tap="pickerShow">选择</text>
        </sl-cell>
        <sl-cell title="楼盘/小区名" :border="false" required>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="floorName"
            placeholder="请输入楼盘/小区名"
            :placeholderStyle="placeholderStyle"
            color="#333"
            fontSize="26rpx"
          />
        </sl-cell>
      </view>
    </u-modal>
    <u-picker
      ref="regionPickerRef"
      :show="showPicker"
      keyName="name"
      :columns="columns"
      @change="pickerChange"
      @cancel="pickerClose"
      @confirm="pickerConfirm"
      :immediateChange="true"
    ></u-picker>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'AddressPopup',
  props: {},
  data() {
    return {
      // 表单提示样式
      placeholderStyle: 'font-size: 26rpx; font-weight: 400 !important',
      // 展示model
      showModel: false,
      // 展示省市区选择
      showPicker: false,
      // 临时缓存数据
      regionMapData: {},
      columns: [],
      cityCode: '',
      cityAddress: '',
      floorName: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {},
  mounted() {
    this.getRegionListByPid()
  },
  methods: {
    close() {
      this.showModel = false
      this.$emit('close')
    },
    show(data) {
      const { cityCode, cityAddress, floorName } = data
      this.cityCode = cityCode
      this.cityAddress = cityAddress
      this.floorName = floorName
      this.showModel = true
      this.$emit('show')
    },
    pickerShow() {
      this.showPicker = true
    },
    pickerClose() {
      this.showPicker = false
    },
    pickerConfirm({ value }) {
      this.pickerClose()
      if (value.length === 3) {
        const province = value[0]
        const city = value[1]
        const area = value[2]
        this.cityCode = area.id
        this.cityAddress = (city?.name === '市辖区' ? province?.name : city?.name) + area?.name
      } else {
        console.error('pickerConfirm value', value)
        this.$Toast('请选择地址')
      }
    },
    pickerChange(e) {
      const { columnIndex, index, indexs } = e
      const currentData = this.columns[columnIndex][index]
      const currentIndexs = this.$deepClone(indexs)
      if (columnIndex === 0) {
        currentIndexs[1] = 0
        currentIndexs[2] = 0
        this.$refs.regionPickerRef.setIndexs(currentIndexs)
        this.getRegionListByPid(currentData.id, 2)
      } else if (columnIndex === 1) {
        currentIndexs[2] = 0
        this.$refs.regionPickerRef.setIndexs(currentIndexs)
        this.getRegionListByPid(currentData.id, 3)
      }
    },
    // type 1:省、2:市、3:区
    async getRegionListByPid(regionPid = 1, type = 1) {
      // 先检查临时缓存数据是否存在
      if (this.regionMapData[regionPid]) {
        const currentData = this.$deepClone(this.regionMapData[regionPid])
        this.$set(this.columns, type - 1, currentData)
        if (type === 1) {
          this.$refs.regionPickerRef.setColumnValues(1, currentData[0])
        } else if (type === 2) {
          this.$refs.regionPickerRef.setColumnValues(2, currentData[0])
          this.getRegionListByPid(currentData[0].id, 2)
        } else if (type === 3) {
          this.getRegionListByPid(currentData[0].id, 3)
        }
        return
      }
      // 查询虚拟门店
      const { status, data, message } = await this.$http('common/getRegionListByPid', {
        regionPid
      })
      if (!status) {
        console.error('getRegionListByPid error', message || '行政区划获取失败')
        return
      }
      this.regionMapData[regionPid] = data

      this.$set(this.columns, type - 1, data)

      if (type === 1) {
        this.getRegionListByPid(data[0].id, 2)
      } else if (type === 2) {
        this.getRegionListByPid(data[0].id, 3)
        this.$refs.regionPickerRef.setColumnValues(1, data[0])
      } else if (type === 3) {
        this.$refs.regionPickerRef.setColumnValues(2, data[0])
      }
    },
    // 确认数据
    handleConfirm() {
      if (!this.cityAddress) {
        this.$Toast('请选择地址')
        return
      } else if (!this.floorName) {
        this.$Toast('请输入楼盘/小区名')
        return
      }
      this.$emit('confirm', {
        cityAddress: this.cityAddress,
        cityCode: this.cityCode,
        floorName: this.floorName
      })
      this.close()
    }
  }
}
</script>

<style lang="scss" scoped></style>
