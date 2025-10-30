<template>
  <div class="region-selector" :style="gridColumn">
    <el-select
      v-if="selectShow(regionType.COUNTRY)"
      v-model="selectCode[regionType.COUNTRY]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(regionType.COUNTRY)"
      size="mini"
      placeholder="选择国家"
      @change="selectChange($event, regionType.COUNTRY)"
      @visible-change="showSelct($event, regionType.COUNTRY)"
    >
      <el-option v-for="item in options[regionType.COUNTRY]" :key="item.id" :value="item.id" :label="item.name"></el-option>
    </el-select>
    <el-select
      v-model="selectCode[regionType.PROVINCE]"
      filterable
      style="width: 100%"
      :disabled="selectDisable(regionType.PROVINCE)"
      size="mini"
      :placeholder="selectCode[0] == '1' ? '选择省份' : '选择城市'"
      @change="selectChange($event, regionType.PROVINCE)"
      @visible-change="showSelct($event, regionType.PROVINCE)"
    >
      <el-option v-for="item in options[regionType.PROVINCE]" :key="item.id" :value="item.id" :label="item.name"></el-option>
    </el-select>
    <el-select
      v-if="selectShow(regionType.CITY)"
      v-model="selectCode[regionType.CITY]"
      size="mini"
      style="width: 100%"
      filterable
      placeholder="选择城市"
      :disabled="selectDisable(regionType.CITY)"
      @change="selectChange($event, regionType.CITY)"
      @visible-change="showSelct($event, regionType.CITY)"
    >
      <el-option v-for="item in options[regionType.CITY]" :key="item.id" :value="item.id" :label="item.name"></el-option>
    </el-select>
    <el-select
      v-if="selectShow(regionType.AREA)"
      v-model="selectCode[regionType.AREA]"
      size="mini"
      filterable
      style="width: 100%"
      placeholder="选择区"
      :disabled="selectDisable(regionType.AREA)"
      @change="selectChange($event, regionType.AREA)"
      @visible-change="showSelct($event, regionType.AREA)"
    >
      <el-option v-for="item in options[regionType.AREA]" :key="item.id" :value="item.id" :label="item.name"></el-option>
    </el-select>
    <el-select
      v-if="selectShow(regionType.COUNTY)"
      v-model="selectCode[regionType.COUNTY]"
      size="mini"
      filterable
      style="width: 100%"
      placeholder="选择县/街道"
      :disabled="selectDisable(regionType.COUNTY)"
      @change="selectChange($event, regionType.COUNTY)"
      @visible-change="showSelct($event, regionType.COUNTY)"
    >
      <el-option v-for="item in options[regionType.COUNTY]" :key="item.id" :value="item.id" :label="item.name"></el-option>
    </el-select>
  </div>
</template>
<script>
/**
 * op-region-select 国家省市区街道选择组件 本组件基于[element-ui](el-upload)二次开发
 * @description 本组件一般用于选择省市区。
 * @property {Boolean} disabled 控制组件是否可编辑
 * @property {Boolean} isShowCountry 是否显示国家
 * @property {Number} disabledLength 禁用个数
 * @property {String} value 行政码，国家是‘1’，其他遵循行政区域码12位行政码
 * @property {Number} type 展示到对应区域 0 - 国家 country,1 - 省 province,2 - 市 city,3 - 区 area,4 - 镇 county
 * @property {Boolean} mutipleVal 两类值：false:单个完整的行政区域code，true:","号间隔的行政区域code
 *
 * @event chooseRegionData 返回当前的行政码、行政名(function(regionData)) regionData = {pids: "**.**.**.**",pidsName: "**.**.**.**"}
 * @example <op-region-select v-model="regionCode" :type="4" @chooseRegionData="getRegionData" />
 */

import { getRegionListByPid, getUCRegionById, getRegionCountryListByPid } from '../../../request-server/api/uc'
import { COUNTRY, PROVINCE, CITY, AREA, COUNTY } from '../core/constract'
import { getData } from '@/helper/utils'

export default {
  name: 'OpRegionSelect',
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    // 禁用个数
    disabledLength: {
      type: Number,
      default: 0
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
    }
  },
  data() {
    return {
      regionType: {
        COUNTRY,
        PROVINCE,
        CITY,
        AREA,
        COUNTY
      },
      options: {
        [COUNTRY]: [],
        [PROVINCE]: [],
        [CITY]: [],
        [AREA]: [],
        [COUNTY]: []
      },
      selectCode: {
        [COUNTRY]: '',
        [PROVINCE]: '',
        [CITY]: '',
        [AREA]: '',
        [COUNTY]: ''
      },
      code: ''
    }
  },
  computed: {
    gridColumn() {
      let columns = this.type
      if (this.isShowCountry) {
        columns += 1
      }
      return `grid-template-columns: repeat(${columns}, minmax(0, 1fr));`
    }
  },
  watch: {
    value(v) {
      if (this.value) {
        if (this.mutipleVal) {
          const valList = this.value.split(',')
          const lastVal = valList[valList.length - 1]
          if (lastVal !== this.code) this.getDefaultCode(lastVal)
        } else {
          // 防止闪烁
          if (this.value !== this.code) this.getDefaultCode(this.value)
        }
      } else {
        this.getDefaultCode('1')
      }
    }
  },
  mounted() {
    if (this.value) {
      if (this.mutipleVal) {
        const valList = this.value.split(',')
        const lastVal = valList[valList.length - 1]
        this.getDefaultCode(lastVal)
      } else {
        this.getDefaultCode(this.value)
      }
    } else {
      this.getDefaultCode('1')
    }
  },

  methods: {
    selectShow(type) {
      if (type == COUNTRY) {
        return this.isShowCountry
      }
      if (this.type > type - 1 && this.selectCode[COUNTRY] == '1') {
        return true
      } else {
        return false
      }
    },
    selectDisable(type) {
      if (this.disabled) return true
      if (type == COUNTRY) {
        return this.disabledLength > COUNTRY
      } else {
        return !this.selectCode[type - 1] || this.disabledLength > type
      }
    },
    // 点击select触发函数
    showSelct(e, a) {
      if (e) {
        // 当前select已加载 则无需调用接口(a为0 则为国家，国家数据list大于1 则无需再加载，其余需判断现有list的pid是否等于上层code)
        if (this.options[a].length > 1) {
          if (a * 1) {
            if (this.options[a][0].pid === this.selectCode[a - 1]) return false
          } else {
            return false
          }
        }
        // a为0 则为请求国家list请求不同接口，其余统一接口 入参为上级选中code
        if (a * 1) {
          getRegionListByPid({ regionPid: this.selectCode[a - 1] }).then((res) => {
            this.options[a] = res.data
          })
        } else {
          this.getCountryList()
        }
      } else {
        if (a) {
          this.returnChooseData(a)
        }
      }
    },
    returnChooseData(a) {
      // 获取到最低级别的以选中的值 和对应的list，并取出对应的pids
      let code = ''
      let options = ''
      for (let k in this.selectCode) {
        if (this.selectCode[k]) {
          code = this.selectCode[k]
          options = this.options[k]
        }
      }
      const pidsData =
        options &&
        options.filter((y) => {
          return y.id === code
        })[0]
      let pids = getData(['pids'], pidsData)
      let pidsName = getData(['pidsName'], pidsData)
      this.$emit('chooseRegionData', {
        pids: pids,
        pidsName: pidsName
      })
    },
    // select改变时触发函数，将更低级别的select清空以及更低级别的下拉值清空
    selectChange(e, a) {
      for (let c in this.selectCode) {
        if (c * 1 > a * 1) {
          this.selectCode[c] = ''
          this.options[c] = []
        }
      }
      this.code = this.selectCode[a]
      if (this.mutipleVal) {
        let _codeList = []
        for (let key in this.selectCode) {
          if (this.selectCode[key]) {
            _codeList.push(this.selectCode[key])
          }
        }
        this.$emit('input', _codeList.join(','))
      } else {
        this.$emit('input', this.code)
      }

      // this.returnChooseData(a)
      this.$forceUpdate()
    },
    // 根据上层传入code 查字典获取该code对应的省市区县编码 以及转义
    getDefaultCode(code) {
      this.selectCode = {
        0: '',
        1: '',
        2: '',
        3: '',
        4: ''
      }
      getUCRegionById({ regionId: code })
        .then((res) => {
          if (res.data && res.data.pids) {
            let pids = res.data.pids.split(',')
            let pidsName = res.data.pidsName.split('.')
            res.data.pids.split(',').forEach((e, i) => {
              //  定义的国家省份等按照index排序
              this.selectCode[i] = pids[i]
              // 仅需将返回的数据放在option内 无需全部options的list都加载
              this.options[i] = [
                {
                  id: pids[i],
                  name: pidsName[i],
                  pids: pids.slice(0, i + 1).join(),
                  pidsName: res.data.pidsName
                }
              ]
            })
            this.code = code
            // this.$emit('pids', this.options[pids.length - 1][0].pids)
            // this.$emit('pidsName', this.options[pids.length - 1][0].pidsName)
          } else {
            this.getDefaultCode('1')
          }
        })
        .catch(() => {})
    },
    // 获取国家列表
    getCountryList() {
      getRegionCountryListByPid().then((res) => {
        this.options[0] = res.data
      })
    }
  }
}
</script>
<style lang="postcss" scoped>
.region-selector {
  display: grid;
}
</style>
