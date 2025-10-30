<template>
  <el-dialog :title="title" append-to-body :visible.sync="dialogVisible" width="50%" :before-close="handleClose">
    <Card v-loading="loading">
      <div slot="content" class="tag-select">
        <el-row :gutter="20">
          <el-col :span="24" class="tag">
            <el-card class="box-card">
              <div slot="header">
                <span>配置标签：</span>
              </div>
              <div>
                <el-tag v-for="(item, index) in selectList" :key="index" type="success" size="medium" closable @close="handleAddClose(item, index)">
                  <span>{{ item.valueName }}</span>
                  <span style="color: #ababab">（{{ item.tagName }}）</span>
                </el-tag>
              </div>
            </el-card>
          </el-col>
          <el-col :span="14" class="search">
            <el-input v-model="searchObj.name" placeholder="请输入" size="medium" clearable>
              <span slot="prepend">标签分类</span>
              <el-button slot="append" type="primary" icon="el-icon-search" @click="search"></el-button>
            </el-input>
          </el-col>
          <el-col :span="24">
            <el-row>
              <div class="tag-list">
                <el-form ref="form" label-width="120px" size="mini">
                  <el-col v-for="(item, index) in listData" :key="index" :span="24" class="search">
                    <template v-if="item.inputType === 'MULTIPLE'">
                      <el-form-item :label="item.name + '：'">
                        <el-checkbox-group v-model="form[item.code]" @change="checkChange(form[item.code], item.code)">
                          <el-checkbox v-for="(it, idx) in item.tagValues" :key="idx" :label="it.valueCode">
                            {{ it.value }}
                          </el-checkbox>
                        </el-checkbox-group>
                      </el-form-item>
                    </template>
                    <template v-else>
                      <el-form-item :label="item.name + '：'">
                        <el-radio-group v-model="form[item.code][0]" @change="radioChange(form[item.code][0], item.code)">
                          <el-radio v-for="(it, idx) in item.tagValues" :key="idx" :label="it.valueCode">
                            {{ it.value }}
                          </el-radio>
                        </el-radio-group>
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
    </Card>
    <span slot="footer" class="dialog-footer op-text-center">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="save">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { pageTagConfigQuery } from '../../request-server/api/menuSelect'
import Card from '@/components/common/NormalCard.vue'
import { deepClone } from '@/helper/utils'

export default {
  components: { Card },

  data() {
    return {
      dialogVisible: false,
      loading: false,
      title: '标签配置',
      form: {}, // 当前表单
      formCopy: {}, // 复制表单
      listData: [], // 列表数据
      selectList: [], // 新增标签
      pages: 1,
      searchObj: {
        name: '',
        pageNo: 1,
        pageSize: 10
      }
    }
  },

  methods: {
    // 关闭
    handleClose() {
      this.dialogVisible = false
      this.selectList = []
      this.searchObj.name = ''
    },

    // 初始化数据
    async initData(data) {
      this.dialogVisible = true
      if (data) {
        this.selectList = deepClone(data)
      }
      this.search()
    },

    // 设置传进来的标签
    setDefaultTag() {},

    // 搜索
    search() {
      this.searchObj.pageNo = 1
      this.formCopy = {}
      this.listData = []
      this.pages = 1
      this.pageTagConfigQueryData()
    },

    // 更多加载
    more() {
      this.searchObj.pageNo += 1
      this.pageTagConfigQueryData()
    },

    // 获取列表数据
    pageTagConfigQueryData() {
      this.loading = true
      let params = {
        applicableBusinessType: 'catalog',
        appCode: 'MTDS',
        ...this.searchObj
      }
      pageTagConfigQuery(params).then((res) => {
        if (res.data) {
          this.loading = false
          this.$set(this.$data, 'pages', Number(res.data.pages))
          res.data.records.forEach((item) => {
            this.$set(this.form, item.code, [])
            this.selectList.forEach((it) => {
              if (it.tagCode === item.code) {
                this.form[item.code].push(it.valueCode)
              }
            })
            this.listData.push(item)
          })
          this.formCopy = deepClone(this.form)
        }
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
                      valueName: it.value,
                      valueCode: it.valueCode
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
                this.selectList.splice(index, 1)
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
            // console.log(index);
            this.listData.map((item) => {
              if (item.code === key) {
                item.tagValues.map((it) => {
                  if (it.valueCode === value) {
                    selected = {
                      tagName: item.name,
                      tagCode: item.code,
                      valueName: it.value,
                      valueCode: it.valueCode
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

    save() {
      this.$emit('saveTag', this.selectList)
      this.handleClose()
    }
  }
}
</script>

<style lang="postcss">
.tag-select {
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
}

.el-dialog__footer {
  text-align: center;
}
</style>
