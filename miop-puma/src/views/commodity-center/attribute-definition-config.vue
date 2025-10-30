<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-row>
          <el-form label-width="100px">
            <el-col :span="4">
              <el-form-item label="适用系统">
                <el-input v-model="params.applicableSystem" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="属性代码">
                <el-input v-model="params.code" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="属性名称">
                <el-input v-model="params.name" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="属性分类">
                <el-select v-model="params.attributeCategory" placeholder="请选择" @change="search" clearable>
                  <el-option
                    v-for="item in attributeCategoryList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
            <el-col :span="2">
              <el-button type="primary" @click="add">新增</el-button>
            </el-col>
            <el-col :span="3">
              <el-button type="primary" @click="clearCache">清理缓存</el-button>
            </el-col>
          </el-form>
        </el-row>
      </template>
      <template #topControl> </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :updateToFix="300">
      <OpColumn
        v-for="column in columns"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">编辑</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}？`" @confirm="deleted(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      >
      </el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import commodityCenterApi from '@/api/commodityCenter.js'
import AddDictionaryConfig from './components/AddDefinitionConfig'
import { datasourceSystemList } from './components/config'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      attributeCategoryList: [
        { label: '标准品', value: 'STANDARD' },
        { label: '辅材', value: 'MATERIALS' },
        { label: '定制品', value: 'CUSTOMIZED' },
        { label: '卡券', value: 'COUPON' },
        { label: '小样品', value: 'SAMPLE' },
        { label: '自营品', value: 'SELF' },
      ],
      inputTypeList: [
        { label: '文本输入框', value: 'TEXT' },
        { label: '数字文本输入框', value: 'NUMBER' },
        { label: '多选框', value: 'CHECKBOX' },
        { label: '单选框', value: 'RADIO' },
        { label: '附件', value: 'ATTACHMENT' },
        { label: '下拉选项', value: 'SELECT' },
      ],
      datasourceSystems: datasourceSystemList,
      loading: false,
      showAdvance: false,
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        applicableSystem: null,
        code: '',
        name: '',
        attributeCategory: null,
        orgId: '',
      },
      total: 0,
      columns: [
        {
          name: '序号',
          type: 'index',
          width: 50,
        },
        {
          name: '适用系统',
          key: 'applicableSystem',
          width: 100,
        },
        {
          name: '属性代码',
          key: 'code',
          width: 180,
        },
        {
          name: '属性名称',
          key: 'name',
          width: 140,
        },
        {
          name: '录入方式',
          key: 'inputType',
          width: 100,
          template: (h, props) => {
            var result = ''
            this.inputTypeList.forEach((element) => {
              if (element.value == props.row.inputType) {
                result = element.label
              }
            })
            return h('span', result)
          },
        },
        {
          name: '属性分类',
          key: 'attributeCategory',
          width: 100,
          template: (h, props) => {
            var result = ''
            this.attributeCategoryList.forEach((element) => {
              if (element.value == props.row.attributeCategory) {
                result = element.label
              }
            })
            return h('span', result)
          },
        },
        {
          name: '数据来源系统',
          key: 'datasourceSystem',
          width: 180,
          template: (h, props) => {
            var result = ''
            this.datasourceSystems.forEach((element) => {
              if (element.value == props.row.datasourceSystem) {
                result = element.label
              }
            })
            return h('span', result)
          },
        },
        {
          name: '数据来源编码',
          key: 'datasourceCode',
          width: 100,
        },
        {
          name: '自定义选项',
          key: 'customOptions',
          width: 160,
        },
        {
          name: '排序',
          key: 'sort',
          width: 100,
        },
        {
          name: '创建人',
          key: 'creator',
          width: 80,
        },
        {
          name: '创建时间',
          key: 'createDt',
          //width: 160,
          type: 'date',
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    deleted(val) {
      commodityCenterApi.deleteDefinition({ id: val.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    clearCache() {
      commodityCenterApi.clearCache().then((res) => {
        this.$message.success('清理成功')
        this.pageFind()
      })
    },
    edit(val) {
      AddDictionaryConfig({
        title: '编辑属性定义',
        data: val,
      }).then((form) => {
        const params = this.handleParams(form)
        commodityCenterApi.modifyDefinition(params).then((res) => {
          this.$message.success('更新成功')
          this.pageFind()
        })
      })
    },
    handleParams(form) {
      const params = {
        tagValues: form.tagValues,
      }
      for (let key in form) {
        params[key] = Array.isArray(form[key]) && form[key].length === 0 ? undefined : form[key]
        if (key === 'orgIds') {
          params[key] = params[key] ? params[key].split(';') : []
        }
      }
      return params
    },
    add() {
      AddDictionaryConfig({
        title: '新增属性定义',
        attributeCategory: this.params.attributeCategory,
      }).then((form) => {
        const params = this.handleParams(form)
        commodityCenterApi.createDefinition(params).then((res) => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    pageFind() {
      this.loading = true
      commodityCenterApi
        .getDefinitionList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
        })
        .catch(() => {
          this.loading = false
        })
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.pageFind()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.pageFind()
    },
    search() {
      this.params.pageNo = 1
      this.pageFind()
    },
  },
}
</script>
