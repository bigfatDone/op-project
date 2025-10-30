<template>
  <div class="address-wraper">
    <div class="control" :style="{ color: textColor }" @click="showArea = true">{{ showName ? showName : '请选择所在地区' }}</div>
    <van-popup v-model="showArea" round position="bottom">
      <van-cascader
        ref="cascader"
        v-model="code"
        :field-names="{
          text: 'name',
          value: 'id',
          children: 'children'
        }"
        :options="options"
        active-color="var(--primary-color)"
        :show-header="false"
        @change="changeArea"
      ></van-cascader>
    </van-popup>
  </div>
</template>
<script>
/**
 * op-region-select 省市区街道选择组件 本组件基于[vant-ui](van-cascader)二次开发
 * @description 本组件一般用于选择省市区。
 * @property {Boolean} disabled 控制组件是否可编辑
 * @property {String} value 行政码，行政区域码12位行政码,和type相对应
 * @property {Number}  type 展示到对应区域 1 - 省 province,2 - 市 city,3 - 区 area,4 - 街道 county
 * @property {Boolean} isShowCountry 是否显示国家
 * @property {Boolean} mutipleVal 两类值：false:单个完整的行政区域code，true:","号间隔的行政区域code
 * @property {Boolean} showRegExp 行政区域的展示方式，以什么字符串间隔
 *
 * @event chooseRegionData 返回当前的行政码、行政名(function(regionData)) regionData = {pids: "**.**.**.**",pidsName: "**.**.**.**"}
 * @example <op-region-select v-model="regionCode" :type="4" @chooseRegionData="getRegionData"/>
 *
 */
import { COUNTY } from '../core/constract'
import { Cascader, Popup } from 'vant'
import { getUCRegionById, getRegionListByPid, getRegionCountryListByPid } from '../../../request-server/api/uc'
export default {
  name: 'OpRegionSelect',
  components: {
    [Cascader.name]: Cascader,
    [Popup.name]: Popup
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    value: {
      type: String,
      default: '1'
    },
    type: {
      type: Number,
      default: COUNTY
    },
    // 是否显示国家
    isShowCountry: {
      type: Boolean,
      default: false
    },
    mutipleVal: {
      type: Boolean,
      default: false
    },
    showRegExp: {
      type: String,
      default: '/'
    }
  },
  data() {
    return {
      options: [],
      code: '',
      areaName: '',
      showArea: false
    }
  },
  computed: {
    inputVal: {
      set(val) {
        this.$emit('input', val)
      },
      get() {
        return this.value
      }
    },
    showName({ areaName, isShowCountry }) {
      if (isShowCountry) {
        return areaName ? areaName.replace(/\./g, this.showRegExp) : ''
      } else {
        const _name = (areaName || '').replace('中国.', '')
        return _name ? _name.replace(/\./g, this.showRegExp) : ''
      }
    },
    textColor({ showName }) {
      return showName ? 'var(--main-text-color)' : 'var(--placeholder-color)'
    }
  },
  mounted() {
    // 有值的时候，根据值构造options
    if (this.value) {
      if (this.mutipleVal) {
        const valList = this.value.split(',')
        const lastVal = valList[valList.length - 1]
        this.initCodeToOptions(lastVal)
      } else {
        this.initCodeToOptions(this.value)
      }
      // 1、没有值则直接搜索中国，获取省份选项
      // 2、如果支持搜索国家，则直接获取国家列表
    } else {
      const _id = this.isShowCountry ? '' : '1'
      this.getOptions(_id).then((list) => {
        this.options = list
      })
    }
  },
  methods: {
    /**
     * 1、当选择的值改变时，请求下一级的数据
     * @param {*} selectedOptions
     * @param {*} tabIndex
     * @param {*} value
     */
    async changeArea({ selectedOptions, tabIndex, value }) {
      let currentType = tabIndex
      // 不需要展示国家时，options的第一层级是省份列表；需要展示国家数据，则tabIndex就是当前层级列表类型
      if (!this.isShowCountry) currentType += 1
      /**
       * 如果选择的tabIndex >= this.type，只执行赋值逻辑
       */
      if (currentType >= this.type) {
        this.setValue(selectedOptions[tabIndex])
        return
      }

      // 当前层级的children已经有值，且至少有一项的时候，不请求数据
      if (selectedOptions[tabIndex].children && selectedOptions[tabIndex].children.length > 0) {
        return
      }
      const _list = await this.getOptions(value)
      if (_list.length > 0) {
        selectedOptions[tabIndex].children = _list
      } else {
        // 如果下一级没有值了，代表到这已经选完了，需要执行赋值逻辑
        this.setValue(selectedOptions[tabIndex])
      }
    },
    // 搜索options
    async getOptions(code) {
      // a为0 则为请求国家list请求不同接口，其余统一接口 入参为上级选中code
      let list = []
      if (code) {
        const res = await getRegionListByPid({ regionPid: code })
        list = res.data
      } else {
        const res = await getRegionCountryListByPid()
        list = res.data.map((item) => {
          item.children = null
          return item
        })
      }
      return list
    },
    setValue(selector) {
      this.inputVal = this.handleCode(selector)
      this.areaName = selector.pidsName
      this.$emit('chooseRegionData', {
        pids: selector.pids,
        pidsName: selector.pidsName
      })
      this.showArea = false
    },
    handleCode(selector) {
      let _val = ''
      if (this.mutipleVal) {
        _val = selector.pids
      } else {
        _val = selector.id
      }
      return _val
    },
    /**
     * 初始化value对应的options
     * @param {*} code 最终的12位行政区域编码
     */
    initCodeToOptions(code) {
      this.code = code
      getUCRegionById({ regionId: code })
        .then((res) => {
          const selector = res.data
          this.areaName = selector.pidsName
          const pidsList = selector.pids.split(',')
          const optionsPromise = pidsList.map((pid) => this.getOptions(pid))
          // 不需要请求最后一组，因为并不需要获取当前code的子数据
          optionsPromise.pop()
          // 如果展示国家，则请求list先请求国家列表
          if (this.isShowCountry) {
            optionsPromise.unshift(this.getOptions())
            pidsList.unshift('')
          }
          Promise.all(optionsPromise).then((resList) => {
            resList.forEach((res, index) => {
              const nextId = pidsList[index + 1]
              if (index === 0) {
                this.options = res
              }
              if (nextId) {
                const nextOption = res.filter((x) => x.id === nextId)
                nextOption[0].children = resList[index + 1] || null
              }
            })
          })
        })
        .catch(() => {})
    }
  }
}
</script>
<style lang="postcss">
.address-wraper {
  display: inline-block;
  cursor: pointer;
  .control {
    font-size: 14px;
  }
}
</style>
