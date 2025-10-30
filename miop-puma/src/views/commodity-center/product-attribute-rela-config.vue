<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="5">
            <el-form-item label="产品分类">
              <el-select v-model="params.categoryId" class="w-full" @change="search">
                <el-option v-for="item in categoryList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="属性代码">
              <el-input v-model="params.attributeCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="属性名称">
              <el-input v-model="params.attributeName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="bind()">绑定属性</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :updateToFix="300">
      <OpColumn label="属性ID" prop="attributeId" :width="200"> </OpColumn>
      <OpColumn label="属性编码" prop="attributeCode" :width="200"> </OpColumn>
      <OpColumn label="属性名称" prop="attributeName" :width="220"> </OpColumn>
      <OpColumn label="默认值" :width="180">
        <template slot-scope="scope">
          <el-input v-model="scope.row.defaultValue" placeholder="请输入内容"></el-input>
        </template>
      </OpColumn>

      <OpColumn label="条件类型" :width="110">
        <template slot-scope="scope">
          <el-select v-model="scope.row.conditionType" placeholder="请选择">
            <el-option v-for="item in conditionOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </template>
      </OpColumn>
      <OpColumn label="排序" :width="100">
        <template slot-scope="scope">
          <el-input v-model="scope.row.sort" placeholder="请输入内容"></el-input>
        </template>
      </OpColumn>
      <OpColumn label="是否作为查询条件" :width="150">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.condition" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="是否在列表中显示" :width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.column" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="是否放开设置可编辑" :width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.allowSettingEdit" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="是否必填" :width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.required" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="是否显示" :width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.show" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="是否作为导入模板" :width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.templateField" active-color="#13ce66" inactive-color="#ff4949"> </el-switch>
        </template>
      </OpColumn>
      <OpColumn label="数据校验规则表达式" :width="220">
        <template slot-scope="scope">
          <el-input v-model="scope.row.ruleExpression" placeholder="请输入内容"></el-input>
        </template>
      </OpColumn>
      <OpColumn label="规则说明" :width="220">
        <template slot-scope="scope">
          <el-input v-model="scope.row.ruleExplain" placeholder="请输入内容"></el-input>
        </template>
      </OpColumn>
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <!--          <div>-->
          <el-button type="text" @click="save(scope.row)">保存</el-button>
          <el-popconfirm :title="`确定解除绑定属性${scope.row.attributeName}？`" @confirm="deleted(scope.row)">
            <el-button slot="reference" type="text" class="ml-3">解除绑定</el-button>
          </el-popconfirm>
          <!--          </div>-->
        </template>
      </OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[100]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import commodityCenterApi from '@/api/commodityCenter.js'
import bindRelaConfig from './components/BindDefinitionConfig'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      conditionOptions: [
        { label: 'EQ', value: 'EQ' },
        { label: 'LT', value: 'LT' },
        { label: 'LIKE', value: 'LIKE' },
        { label: 'IN', value: 'IN' },
      ],
      categoryList: [],
      loading: false,
      showAdvance: false,
      tableData: [],
      selectedDefinitions: [],
      params: {
        pageNo: 1,
        pageSize: 100,
        categoryId: '',
        attributeCode: '',
        attributeName: '',
      },
      total: 0,
    }
  },
  created() {
    this.params.categoryId = '1376366499228540929'
    this.initOptions()
    this.search()
  },
  methods: {
    initOptions() {
      commodityCenterApi.getCategoryList({ pageSize: 100 }).then((res) => {
        this.categoryList = res.map((item) => ({
          label: item.name,
          value: item.id,
        }))
      })
    },
    deleted(val) {
      commodityCenterApi.deleteRela({ id: val.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    save(val) {
      if (!val) return
      // 校验处理
      if (val.defaultValue && val.ruleExpression) {
        const regexp = new RegExp(val.ruleExpression)
        const vaild = regexp.test(val.defaultValue)
        if (!vaild) return this.$message.error(val.ruleExplain || '请根据数据校验规则填写默认值')
      }
      // 单独对属性名称是'长'、'宽'、'高'的默认值进行校验处理
      const attributeDataName = '长,宽,高'
      if (attributeDataName.includes(val.attributeName) && val.defaultValue) {
        const val = /^(([1-9]{1}\d*)|([0]{1}))(\.(\d){0,2})?$/.test(val.defaultValue)
        if (!val) return this.$message.error('默认值只能输入数字且最多保留两位小数')
      }
      commodityCenterApi.modifyRela(val).then(() => {
        this.$message.success('保存产品类别属性关联成功！')
        this.search()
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
    bind() {
      bindRelaConfig({
        title: '绑定产品分类属性关联',
        data: { categoryId: this.params.categoryId, selectedDefinitions: this.selectedDefinitions },
      }).then(() => {
        this.search()
      })
    },
    pageFind() {
      this.loading = true
      commodityCenterApi
        .getRelaList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.selectedDefinitions = []
          for (let key in res.records) {
            this.selectedDefinitions[key] = res.records[key].attributeId
          }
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
      if (!this.params.categoryId) {
        this.$message({
          message: '请先选择产品分类',
          type: 'warning',
        })
        return
      }
      this.params.pageNo = 1
      this.pageFind()
    },
  },
}
</script>
