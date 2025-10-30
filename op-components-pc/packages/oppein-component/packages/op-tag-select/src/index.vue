<template>
  <div class="op-tag-select">
    <el-row v-loading="loading" :gutter="20">
      <el-col v-if="$slots.default" :span="24">
        <slot></slot>
      </el-col>
      <el-col :span="24" class="tag">
        <el-card class="box-card">
          <div slot="header">
            <span>已有标签：</span>
          </div>
          <div>
            <el-tag v-for="(item, index) in hasSelectList" :key="index" type="primary" size="medium" closable @close="handleTagClose(item, index)">
              <span>{{ item.value }}</span>
              <span style="color: #ababab">（{{ item.tagName }}）</span>
            </el-tag>
          </div>
        </el-card>
      </el-col>
      <el-col :span="24" class="tag">
        <el-card class="box-card">
          <div slot="header">
            <span>新增标签：</span>
          </div>
          <div>
            <el-tag v-for="(item, index) in selectList" :key="index" type="success" size="medium" closable @close="handleAddClose(item, index)">
              <span>{{ item.valueName }}</span>
              <span style="color: #ababab">（{{ item.tagName }}）</span>
            </el-tag>
          </div>
        </el-card>
      </el-col>
      <el-form ref="form" :model="searchObj" label-width="100px">
        <el-col :span="10" class="search">
          <el-form-item label="适用系统">
            <el-select v-model="searchObj.appCode" placeholder="请选择" size="mini" filterable clearable style="width: 100%">
              <el-option v-for="item in applicableSystemList" :key="item.id" :label="item.appName" :value="item.appCode"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="search">
          <el-form-item label="标签名称">
            <el-input v-model="searchObj.name" placeholder="请输入" size="small" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="search">
          <el-form-item label="标签值名称">
            <el-input v-model="searchObj.value" placeholder="请输入" size="small" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="search">
          <el-form-item label="标签值编码">
            <el-input v-model="searchObj.valueCode" placeholder="请输入" size="small" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="search">
          <el-button type="primary" size="small" style="margin-left: 20px" @click="search">搜索</el-button>
        </el-col>
      </el-form>
      <el-col :span="24">
        <el-row>
          <div class="tag-list">
            <el-form ref="form" label-width="120px">
              <el-col v-for="(item, index) in listData" :key="index" :span="24" class="search">
                <template v-if="item.inputType === 'MULTIPLE'">
                  <el-form-item :label="item.name + '：'">
                    <el-checkbox-group v-model="form[item.code]" @change="checkChange(form[item.code], item.code)">
                      <el-checkbox v-for="(it, idx) in item.tagValues" :key="idx" :label="it.valueCode">
                        {{ it.value }}
                      </el-checkbox>
                    </el-checkbox-group>
                    <span v-if="filterShowMore(item.code)" class="more" @click="batchTagPageQuery(item.code)">更多...</span>
                  </el-form-item>
                </template>
                <template v-else>
                  <el-form-item :label="item.name + '：'">
                    <el-radio-group v-model="form[item.code][0]" @change="radioChange(form[item.code][0], item.code)">
                      <el-radio v-for="(it, idx) in item.tagValues" :key="idx" :label="it.valueCode">
                        {{ it.value }}
                      </el-radio>
                    </el-radio-group>
                    <span v-if="filterShowMore(item.code)" class="more" @click="batchTagPageQuery(item.code)">更多...</span>
                  </el-form-item>
                </template>
              </el-col>
            </el-form>
            <el-col :span="24">
              <div v-if="pages > searchObj.pageNo" class="more op-padding-bottom-20" @click="more()">加载更多</div>
            </el-col>
          </div>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { deepClone } from '@/helper/utils.js'
import { pageTagConfigQuery, getApplicableSystem, batchTagPage, querySelectedTagSet, batchTagging } from '~pkg/request-server/api/menuSelect'

export default {
  name: 'OpTagSelect',

  props: {
    appCode: {
      type: String
    },

    subAppCode: {
      type: String
    },

    // 业务类型
    businessType: {
      type: String,
      required: true
    },

    // 是否绑定标签到业务对象
    batchTag: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      businessIds: [],
      defaultValue: {},
      loading: false,
      form: {}, // 当前表单
      formCopy: {}, // 复制表单
      listData: [], // 列表数据
      hasSelectList: [], // 已选择标签
      deletedList: [],
      selectList: [], // 新增标签
      applicableSystemList: [], // 适用系统
      pages: 1,
      valueLimit: 20,
      formConfig: {},
      searchObj: {
        appCode: null,
        name: '',
        value: '',
        valueCode: '',
        pageNo: 1,
        pageSize: 10
      }
    }
  },

  mounted() {
    this.getApplicableSystemList()
  },

  methods: {
    // 过滤加载更多显示按钮
    filterShowMore(tagCode) {
      return this.formConfig[tagCode] && this.formConfig[tagCode].isSearch
    },

    // 初始化数据
    async init(businessOrTagList = []) {
      this.selectList = []
      this.deletedList = []
      this.hasSelectList = businessOrTagList.filter((item) => typeof item === 'object' && !Array.isArray(item))
      this.searchObj.appCode = this.appCode ? this.appCode : null
      this.businessIds = businessOrTagList.filter((item) => typeof item === 'string')
      if (this.businessIds.length > 0) {
        await this.querySelectedTagSetData()
      }
      await this.search()
    },

    // 搜索
    async search() {
      this.searchObj.pageNo = 1
      this.formCopy = {}
      this.formConfig = {}
      this.listData = []
      this.pages = 1
      await this.pageTagConfigQueryData()
    },

    // 更多加载
    more() {
      this.searchObj.pageNo += 1
      this.pageTagConfigQueryData()
    },

    // 获取列表数据
    async pageTagConfigQueryData() {
      this.loading = true
      let params = {
        applicableBusinessType: this.businessType,
        valueLimit: this.valueLimit,
        ...this.searchObj
      }
      const res = await pageTagConfigQuery(params)

      if (res.status) {
        this.loading = false
        if (this.searchObj.pageNo === 1) {
          // 修复watch参数变化没有置空
          this.listData = []
          this.form = {}
        }
        this.$set(this.$data, 'pages', Number(res.data.pages))
        res.data.records.forEach((item) => {
          this.$set(this.form, item.code, [])
          this.$set(this.formConfig, item.code, {
            isSearch: item.tagValues.length === this.valueLimit,
            pageNo: 1,
            pageSize: this.valueLimit
          })
          this.hasSelectList.forEach((it) => {
            if (it.tagCode === item.code) {
              this.form[item.code].push(it.valueCode)
            }
          })
          this.listData.push(item)
        })
        this.formCopy = deepClone(this.form)
      }
    },

    // 分页查询标签值
    async batchTagPageQuery(tagCode) {
      let _this = this
      this.loading = true
      this.formConfig[tagCode].pageNo += 1
      let params = {
        tagCode,
        pageNo: this.formConfig[tagCode].pageNo,
        pageSize: this.formConfig[tagCode].pageSize
      }
      await batchTagPage(params).then((res) => {
        if (res.data) {
          _this.listData.forEach((item) => {
            if (item.code === tagCode) {
              if (res.data.records.length > 0) {
                item.tagValues.push(...res.data.records)
              }
              if (this.formConfig[tagCode].pageSize === res.data.records.length) {
                this.formConfig[tagCode].isSearch = true
              } else {
                this.formConfig[tagCode].isSearch = false
              }
            }
          })
          this.loading = false
        }
      })
    },

    async querySelectedTagSetData() {
      const { businessType } = this.$props
      const { businessIds } = this.$data
      const { status, data } = await querySelectedTagSet({ businessType, businessIds })
      status && this.hasSelectList.push(...this.duplicateRemovalArr(data))
    },

    // 数组去重
    duplicateRemovalArr(arr) {
      if (!arr || !arr.length) {
        return []
      }
      let newObj = {}
      return arr.reduce((accumulator, list) => {
        if (!newObj[list.tagCode + '-' + list.valueCode]) {
          newObj[list.tagCode + '-' + list.valueCode] = true
          // list.isDelete = false
          accumulator.push(list)
        }
        return accumulator
      }, [])
    },

    // 适用系统
    getApplicableSystemList() {
      getApplicableSystem()
        .then((res) => {
          if (res.status) {
            this.applicableSystemList = res.data
          }
        })
        .catch((e) => {
          console.log(e)
        })
    },

    /** 复选框选择标签
     * @param {Array} value 选中值
     * @param {String} code 别名
     */
    checkChange(value, code) {
      Object.keys(this.formCopy).forEach((key) => {
        // 匹配同表单同个字段
        if (code === key) {
          // 复选框为勾选
          if (value.length > this.formCopy[key].length) {
            let selected = {}
            this.listData.map((item) => {
              if (item.code === key) {
                item.tagValues.map((it) => {
                  if (it.valueCode === value[value.length - 1]) {
                    selected = {
                      tagName: item.name,
                      tagCode: item.code,
                      tagId: item.id,
                      valueName: it.value,
                      valueCode: it.valueCode,
                      valueId: it.id
                    }
                    this.selectList.push(selected)
                  }
                })
              }
            })
          } else {
            // 复选框为取消勾选
            this.formCopy[key].map((item) => {
              if (!value.some((it) => it === item)) {
                let index = this.selectList.findIndex((el) => {
                  return el.tagCode === code && el.valueCode === item
                })
                index >= 0 && this.selectList.splice(index, 1)
                index = this.hasSelectList.findIndex((el) => {
                  return el.tagCode === code && el.valueCode === item
                })
                index >= 0 && this.deletedList.push(...this.hasSelectList.splice(index, 1))
              }
            })
          }
        }
      })
      this.formCopy = deepClone(this.form)
    },

    /** 单选框选择标签
     * @param {Array} value 选中值
     * @param {Array} code 别名
     */
    radioChange(value, code) {
      Object.keys(this.formCopy).forEach((key) => {
        // 匹配同表单同个字段
        if (code === key) {
          if (value) {
            let selected = {}
            // 单选，默认去掉之前选中同一行数据
            let index = this.selectList.findIndex((el) => {
              return el.tagCode === code
            })
            if (index !== -1) {
              this.selectList.splice(index, 1)
            }
            index = this.hasSelectList.findIndex((el) => {
              return el.tagCode === code
            })
            index >= 0 && this.deletedList.push(...this.hasSelectList.splice(index, 1))
            this.listData.map((item) => {
              if (item.code === key) {
                item.tagValues.map((it) => {
                  if (it.valueCode === value) {
                    selected = {
                      tagName: item.name,
                      tagCode: item.code,
                      tagId: item.id,
                      valueName: it.value,
                      valueCode: it.valueCode,
                      valueId: it.id
                    }
                    this.selectList.push(selected)
                  }
                })
              }
            })
          }
        }
      })
      this.formCopy = deepClone(this.form)
    },

    // 删除新增标签
    handleAddClose(item, index) {
      this.selectList.splice(index, 1)
      Object.keys(this.form).forEach((key) => {
        if (item.tagCode === key) {
          if (Array.isArray(this.form[key])) {
            this.form[key].splice(this.form[key].indexOf(item.valueCode), 1)
          } else {
            this.form[key] = ''
          }
        }
      })
      this.formCopy = deepClone(this.form)
    },

    // 删除已选标签（置灰）
    handleTagClose(item, index) {
      this.deletedList.push(...this.hasSelectList.splice(index, 1))
      Object.keys(this.form).forEach((key) => {
        if (item.tagCode === key) {
          if (Array.isArray(this.form[key])) {
            this.form[key].splice(this.form[key].indexOf(item.valueCode), 1)
          } else {
            this.form[key] = ''
          }
        }
      })
      this.formCopy = deepClone(this.form)
    },

    // 设置选项值
    setModel() {
      let selectList = []
      this.selectList.forEach((item) => {
        let index = 0
        if (
          selectList.some((i, idx) => {
            if (i.tagCode === item.tagCode) {
              index = idx
              return true
            }
            return false
          })
        ) {
          selectList[index].tagValues.push({
            valueName: item.valueName,
            valueCode: item.valueCode,
            valueId: item.valueId
          })
        } else {
          selectList.push({
            tagName: item.tagName,
            tagCode: item.tagCode,
            tagId: item.tagId,
            tagValues: [
              {
                valueName: item.valueName,
                valueCode: item.valueCode,
                valueId: item.valueId
              }
            ]
          })
        }
      })
      this.defaultValue = Object.assign(this.value, { selectList })
      this.$emit('input', deepClone(this.defaultValue))
    },

    save() {
      if (this.batchTag)
        return new Promise((resolve, reject) => {
          const { appCode, subAppCode, businessType } = this.$props
          const { businessIds } = this.$data
          batchTagging({
            appCode,
            subAppCode,
            businessType,
            businessIds,
            deletedTagSets: this.deletedList.map(({ tagCode, valueCode }) => ({
              tagCode,
              valueCode
            })),
            newAddTagSets: this.selectList.map(({ tagCode, tagName, valueCode, valueName }) => ({
              tagCode,
              tagName,
              valueCode,
              valueName
            }))
          })
            .then(({ status, message }) => {
              if (status) {
                resolve(businessIds)
                this.deletedList = []
              } else {
                reject({ message })
              }
            })
            .catch((reason) => reject(reason))
        })
      const deletedTagSets = this.deletedList.map(({ tagId, tagCode, tagName, value, valueCode, businessId }) => ({
        tagId,
        tagCode,
        tagName,
        value,
        valueCode,
        businessId
      }))
      this.deletedList = []
      return {
        hasSelectedTagSets: this.hasSelectList,
        deletedTagSets,
        newAddTagSets: this.selectList.map(({ valueName: value, ...rest }) => Object.assign(rest, { value }))
      }
    }
  }
}
</script>

<style lang="postcss">
.op-tag-select {
  .tag {
    .el-card__header {
      padding: 10px 20px !important;
    }
    .el-tag {
      margin-right: 15px;
      margin-bottom: 10px;
    }
  }
  .search {
    margin: 10px 0;
    .el-input-group__append {
      background-color: #fff;
    }
    .el-radio {
      padding: 5px;
    }
  }
  .more {
    text-align: center;
    color: #fda775;
    cursor: pointer;
  }
  .tag-list {
    height: 400px;
    overflow: auto;
    .el-form-item--mini.el-form-item {
      margin-bottom: 0px !important;
    }
  }
  .box-card {
    margin-bottom: 15px;
  }
}
</style>
