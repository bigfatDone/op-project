<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="1400px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="submit"
  >
    <template>
      <!-- <el-select v-model="categoryId" placeholder="请选择">
        <el-option
          v-for="item in options"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        >
        </el-option>
      </el-select>-->
      <el-row>
        <el-form label-width="100px">
          <!--<el-col :span="4">
              <el-form-item label="适用系统">
                <el-input
                  v-model="params.applicableSystem"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>-->
          <el-col :span="4">
            <el-form-item label="属性ID">
              <el-input v-model="idStrs" placeholder="多个ID间用,号隔开" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="属性代码">
              <el-input v-model="params.code" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="属性名称">
              <el-input v-model="params.name" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <!--<el-form-item label="属性名称">
                <el-input v-model="params.name" clearable></el-input>
              </el-form-item>-->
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
        </el-form>
      </el-row>
    </template>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column label="自定义关联ID" width="150">
        <template slot-scope="scope">
          <el-input v-model="scope.row.id" placeholder="请输入内容"></el-input>
        </template>
      </el-table-column>
      <el-table-column prop="attributeId" label="属性ID" width="80"> </el-table-column>
      <el-table-column prop="attributeCode" label="属性编码" width="150"> </el-table-column>
      <el-table-column prop="attributeName" label="属性名称" width="80"> </el-table-column>
      <el-table-column label="默认值" width="150">
        <template slot-scope="scope">
          <el-input v-model="scope.row.defaultValue" placeholder="请输入内容"></el-input>
        </template>
      </el-table-column>
      <el-table-column label="是否作为查询条件" width="80">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.condition" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.condition ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="条件类型" width="100">
        <template slot-scope="scope">
          <el-select v-model="scope.row.conditionType" placeholder="请选择">
            <el-option v-for="item in conditionOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="是否在列表中显示" width="80">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.column" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.column ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="排序" width="100">
        <template slot-scope="scope">
          <el-input v-model="scope.row.sort" placeholder="序号"></el-input>
        </template>
      </el-table-column>

      <el-table-column label="是否放开设置可编辑" width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.allowSettingEdit" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.allowSettingEdit ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="是否必填" width="80">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.required" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.required ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="是否显示" width="80">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.show" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.show ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="是否作为导入模板" width="80">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.templateField" active-color="#13ce66" inactive-color="#ff4949"> </el-switch
          >{{ scope.row.templateField ? '是' : '否' }}
        </template>
      </el-table-column>

      <el-table-column label="数据校验规则表达式" :width="150">
        <template slot-scope="scope">
          <el-input v-model="scope.row.ruleExpression" placeholder="请输入内容"></el-input>
        </template>
      </el-table-column>

      <el-table-column label="规则说明" :width="150">
        <template slot-scope="scope">
          <el-input v-model="scope.row.ruleExplain" placeholder="请输入内容"></el-input>
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right">
        <template slot-scope="scope">
          <el-button v-if="selectedDefinitions.includes(scope.row.attributeId)" size="mini" type="info" disabled
            >已绑定</el-button
          >
          <el-button v-else size="mini" type="success" @click="handleBind(scope.row)">绑定</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
    <div slot="footer">
      <el-button type="primary" @click="submit">关 闭</el-button>
    </div>
  </el-dialog>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter'
export default {
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: null,
    },
  },
  setup(props) {},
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
      categoryId: '',
      selectedDefinitions: [],
      idStrs: '',
      params: {
        pageNo: 1,
        pageSize: 10,
        applicableSystem: null,
        code: '',
        name: '',
        idList: [],
        orgId: '',
        attributeCategory: '',
      },
      total: 0,
      options: [],
      conditionOptions: [
        { label: 'EQ', value: 'EQ' },
        { label: 'LT', value: 'LT' },
        { label: 'LIKE', value: 'LIKE' },
        { label: 'IN', value: 'IN' },
      ],
      tableData: [],
    }
  },
  computed: {},
  created() {
    this.dialogVisible = true
    this.selectedDefinitions = this.data.selectedDefinitions
    this.categoryId = this.data.categoryId
    this.search()
  },
  methods: {
    handleBind(row) {
      if (!row) return
      // 校验处理
      if (row.defaultValue && row.ruleExpression) {
        const regexp = new RegExp(row.ruleExpression)
        const vaild = regexp.test(row.defaultValue)
        if (!vaild) return this.$message.error(row.ruleExplain || '请根据数据校验规则填写默认值')
      }
      // 单独对属性名称是'长'、'宽'、'高'的默认值进行校验处理
      const attributeDataName = '长,宽,高'
      if (attributeDataName.includes(row.attributeName) && row.defaultValue) {
        const val = /^(([1-9]{1}\d*)|([0]{1}))(\.(\d){0,2})?$/.test(row.defaultValue)
        if (!val) return this.$message.error('默认值只能输入数字且最多保留两位小数')
      }
      commodityCenterApi.createRela(row).then(() => {
        this.selectedDefinitions.push(row.attributeId)
        this.$message.success('绑定产品类别属性关联成功！')
        this.search()
      })
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', {})
      this.handleClose()
    },
    pageFind() {
      this.loading = true
      if (this.idStrs.trim()) {
        console.log(this.idStrs)
        this.params.idList = this.idStrs.split(',')
      }
      commodityCenterApi
        .getDefinitionList({ ...this.params })
        .then((res) => {
          this.loading = false
          var arributeRelas = []
          var index = 0
          for (let item of res.records) {
            arributeRelas[index] = {
              id: '',
              categoryId: this.categoryId,
              attributeId: item.id,
              attributeCode: item.code,
              attributeName: item.name,
              defaultValue: '',
              conditionType: 'EQ',
              sort: 0,
              condition: true,
              column: true,
              allowSettingEdit: false,
              required: true,
              show: true,
              templateField: true,
            }
            index++
          }

          this.tableData = arributeRelas || []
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
