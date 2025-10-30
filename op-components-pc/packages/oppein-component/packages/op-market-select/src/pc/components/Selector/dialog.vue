<template>
  <el-dialog :title="title" append-to-body :visible.sync="visible" width="1200px" top="8vh" @close="close">
    <el-container>
      <el-main class="p-0">
        <div style="margin-bottom: 10px">
          <el-form v-if="searchConfig" ref="form" :label-width="searchConfig.labelWidth" :label-position="searchConfig.align">
            <el-row>
              <el-col v-for="formItem in searchConfig.formItem" :key="formItem.key" :span="formItem.span">
                <el-form-item :label="formItem.label" :label-width="formItem.labelWidth">
                  <el-input v-if="formItem.type == 'input'" v-model="formItem.value" :placeholder="formItem.placeholder"></el-input>
                  <el-select
                    v-else-if="formItem.type === 'select'"
                    v-model="formItem.value"
                    :disabled="formItem.disabled"
                    :clearable="formItem.clearable"
                    :multiple="formItem.multiple"
                    :filterable="formItem.filterable"
                  >
                    <el-option v-for="o in formItem.options" :key="o.value" :label="o.label" :value="o.value" :disabled="o.disabled"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item>
                  <el-button type="primary" @click="onSubmit">搜索</el-button>
                  <el-button @click="onClear">重置</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <el-table
          ref="multipleTable"
          v-loading="loading"
          border
          :data="tableData"
          :row-key="getRowKey"
          :height="height"
          @row-click="rowClick"
          @selection-change="handleSelectionChange"
          @current-change="handleCurrent"
        >
          <el-table-column v-if="multiple" type="selection" width="55" :reserve-selection="true"></el-table-column>
          <el-table-column v-else label="" width="55">
            <template scope="scope">
              <el-radio v-model="radioObj.id" :label="scope.row.id" style="padding-left: 10px; margin-right: -25px">&nbsp;</el-radio>
            </template>
          </el-table-column>
          <el-table-column v-for="item in tableHead" :key="item.id" :label="item.label" align="center" :min-width="item.width">
            <template slot-scope="scope">{{ scope.row[item.value] }}</template>
          </el-table-column>
        </el-table>
        <el-pagination
          :current-page.sync="params.pageNo"
          :page-sizes="[10, 20, 30, 40]"
          :page-size.sync="params.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          class="right mt-10"
          @current-change="getMarketUser"
          @size-change="getMarketUser"
        ></el-pagination>
      </el-main>
      <el-aside v-if="multiple" width="250px">
        <el-card class="box-card">
          <div slot="header" class="clearfix">
            <span>已选择</span>
          </div>
          <div :style="`height:${height - 24}px;overflow: auto;`">
            <div v-for="(item, index) in selected" :key="item.id">
              <el-tag size="medium" closable class="mb-5 tag" @close="removeSelected(item, index)">
                {{ item.name }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-aside>
    </el-container>
    <el-footer class="center mt-10">
      <el-button @click="close">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </el-footer>
  </el-dialog>
</template>
<script>
import { getMarketSearch } from '~pkg/request-server/api/uc'
export default {
  name: 'MarketSelector',
  props: {
    multiple: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: ''
    },
    defaultData: {
      type: Array,
      default: () => []
    },
    tableHead: {
      type: Array,
      default: () => [
        { label: '商场编码', value: 'id', 'min-width': '50' },
        { label: '商场名称', value: 'name', 'min-width': '100' },
        { label: '商场行政区域', value: 'no', 'min-width': '50' },
        { label: '商场地址', value: 'no', 'min-width': '50' }
      ]
    },
    defaultSearchConfig: {
      type: Object,
      default: () => ({
        formItem: [
          {
            type: '关键字',
            label: '',
            labelWidth: '100px',
            key: 'searchStr',
            placeholder: '999'
          }
        ]
      })
    }
  },
  data() {
    return {
      visible: true,
      currentSelect: [],
      selected: [],
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      loading: false,
      radioObj: {},
      height: 460,
      searchConfig: null
    }
  },
  mounted() {
    this.getMarketUser()
    this.$nextTick(() => {
      if (this.defaultData && this.defaultData.length > 0) {
        this.$refs.multipleTable.selection.push(...this.defaultData)
        this.selected = this.$refs.multipleTable.selection
        if (!this.multiple) {
          this.radioObj = this.$refs.multipleTable.selection[0]
        }
      }
    })
    this.searchConfig = { ...this.defaultSearchConfig }
  },
  methods: {
    getRowKey(row) {
      return row.id
    },
    onSubmit() {
      if (this.searchConfig && this.searchConfig.formItem && this.searchConfig.formItem.length) {
        const buildObject = (arr) => {
          const obj = {}
          for (let i = 0; i < arr.length; i++) {
            const { key, value } = arr[i]
            obj[key] = value
          }
          return obj
        }
        let params = buildObject(this.searchConfig.formItem)
        this.params = Object.assign(this.params, params)
        this.params.pageNo = 1
        this.getMarketUser()
      }
    },
    onClear() {
      if (this.searchConfig && this.searchConfig.formItem && this.searchConfig.formItem.length) {
        this.searchConfig.formItem.map((item) => {
          return (item.value = null)
        })
        this.params = {
          pageNo: 1,
          pageSize: 20
        }
        this.getMarketUser()
      }
    },
    async getMarketUser() {
      try {
        this.loading = true
        let res = await getMarketSearch(this.params)
        if (res.status && res.data && Array.isArray(res.data.records)) {
          this.loading = false
          this.tableData = res.data.records
          this.total = res.data.total
        }
      } catch (err) {
        console.log(err, '获取商场失败')
      }
    },
    rowClick(row) {
      this.$refs.multipleTable.toggleRowSelection(row)
    },
    removeSelected(item, index) {
      this.$refs.multipleTable.selection.splice(index, 1)
      this.selected = this.$refs.multipleTable.selection
    },
    handleCurrent(val) {
      if (val && !this.multiple) {
        this.radioObj = val
        this.selected = [val]
      }
    },
    handleSelectionChange(val) {
      if (this.multiple) {
        this.selected = val
      }
    },
    close() {
      this.visible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', this.selected)
      this.close()
    }
  }
}
</script>
<style lang="postcss" scoped>
.right {
  text-align: right;
}
.mt-10 {
  margin-top: 10px;
}
.mb-5 {
  margin-bottom: 5px;
}
.p-0 {
  padding: 0;
  padding-right: 10px;
}
.el-main.p-0 {
  height: auto;
}
.center {
  text-align: center;
}
</style>
