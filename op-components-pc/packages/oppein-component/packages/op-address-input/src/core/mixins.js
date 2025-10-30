import api from '@/hooks/useAmap/webApi'

export default {
  props: {
    // 是否失去焦点后自动隐藏，true默认3秒，传入时间毫秒
    autoHideAfterBlur: { type: [Boolean, Number], default: false },
    // 是否隐藏当前定位行，隐藏后查询地址不再限制当前省市
    hidePosition: { type: Boolean, default: false },
    // https://developer.amap.com/api/webservice/guide/api/newpoisearch#t5 // 参数
    // https://developer.amap.com/api/webservice/download POI分类编码
    poiParams: { type: Object, default: () => ({}) },
    disabled: { type: Boolean, default: false }, // 是否禁用
    clearable: { type: Boolean, default: false },
    placeholder: { type: String, default: '输入地址关键字后按回车搜索' },
    value: { type: String, default: '' } // 双向绑定的输入框值
  },
  created() {
    this.searchTxt = this.value
  },
  data() {
    return {
      visible: false, // 手动关闭可以操作this.$refs.AddressInput.visible = false
      loading: false,
      searchTxt: '',
      searchCity: '',
      searchCityList: [],
      position: null, // 当前定位
      searchList: [], // 搜索列表
      selection: null // 选择结果
    }
  },

  computed: {
    cityList() {
      return this.searchCityList.filter((x) => x.value !== this.searchCity)
    }
  },
  watch: {
    value(v) {
      if (v !== this.searchTxt) {
        this.searchTxt = v
      }
    },
    searchTxt(v) {
      this.$emit('input', v)
    }
  },
  methods: {
    addressSelect(item) {
      if (item) {
        this.searchTxt = item.pname + item.cityname + item.adname + item.address + item.name
      } else {
        this.searchTxt = ''
      }
      item.formatAddress = this.searchTxt
      this.selection = item
      this.$emit('change', item)
      // console.log('change 选择结果：', item)
      this.visible = false
    },
    searchCityChange(city) {
      this.searchCity = city
      this.searchAction()
    },
    async searchAction() {
      if (this.disabled) return
      this.loading = true
      const rs = await api.keywordsSearch({
        keywords: this.searchTxt,
        region: !this.hidePosition ? this.searchCity : null,
        ...this.poiParams
      })
      this.loading = false
      // console.log('搜索结果：', rs)
      if (rs.status === '1') {
        this.searchList = rs.pois
      }
    },
    async inputFocus() {
      if (this.disabled) return
      clearTimeout(this.timer)
      this.timer = null
      this.visible = true
      if (this.position) return
      const session = sessionStorage.getItem('AMAP_IP_POSITION')
      if (session) {
        this.initPosition(JSON.parse(session))
        // console.log('缓存的ip定位结果', this.position)
        return
      }
      this.loading = true
      const rs = await api.ip()
      this.loading = false
      // console.log('查询ip定位结果', rs)
      if (rs.status === '1') {
        this.initPosition(rs)
        sessionStorage.setItem('AMAP_IP_POSITION', JSON.stringify(rs))
      }
    },
    initPosition(obj) {
      this.position = obj
      this.searchCity = this.position.city
      this.searchCityList = [
        { label: this.position.city, value: this.position.city },
        { label: this.position.province, value: this.position.province },
        { label: '全国', value: '' }
      ]
    },
    inputBlur() {
      if (!this.autoHideAfterBlur) return
      const type = typeof this.autoHideAfterBlur
      this.timer = setTimeout(
        () => {
          this.visible = false
        },
        type === 'boolean' ? 3000 : this.autoHideAfterBlur
      )
    }
  }
}
