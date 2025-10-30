<template>
  <el-container class="model-container">
    <op-aside-tree @node-click="handleNodeClick" :default-expanded-keys="[0]" />
    <el-main style="overflow: hidden">
      <TableSearch>
        <template #simple>
          <el-form label-width="0px">
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.name" placeholder="请输入关键字" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.moduleKey" placeholder="请输入表单Key" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
          </el-form>
        </template>
        <template #topControl>
          <div class="text-right mr-2">
            <el-button type="primary" @click="addForm">添加</el-button>
          </div>
        </template>
      </TableSearch>
      <OpTable :data="tableData" :loading="loading">
        <OpColumn
          v-for="column in tableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :label="column.name"
          :template="column.template"
          :tooltipTemplate="column.tooltipTemplate"
          :prop="column.key"
          :showTooltip="column.showTooltip"
        ></OpColumn>
        <OpColumn label="操作" fixed="right" :width="220">
          <template slot-scope="scope">
            <div>
              <!-- <el-button class="ml-2" @click="preview(scope.row)" type="text">预览</el-button> -->
              <el-button class="ml-2" @click="editBo(scope.row)" type="text">修改建模关系</el-button>
              <el-button class="ml-2" @click="publish(scope.row)" type="text">发布新版</el-button>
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
          layout="total, sizes, prev, pager, next,jumper"
          :total="total"
        ></el-pagination>
      </div>
    </el-main>
  </el-container>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import formCenterApi from '@/api/formCenter'
import formModuleDesign from './components/formModuleDesignDialog'
import AddForm from './components/AddForm'
import CopyForm from './components/CopyForm'
import FormVersion from './components/FormVersion'
import PublishFormModule from './components/PublishFormModule'
export default {
  name: 'formModuleManager',
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      formId: null,
      formDefId: null,
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        moduleKey: '',
        name: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        {
          name: '名称',
          key: 'name',
          template: (h, props) => {
            return (
              <el-link
                type="primary"
                onClick={() => {
                  this.edit(props.row)
                }}
              >
                {props.row.name}
              </el-link>
            )
          },
        },
        { name: '关键字', key: 'moduleKey' },
        {
          name: '创建人',
          key: 'creator',
        },
        {
          name: '创建时间',
          key: 'createDt',
          type: 'date',
        },
        {
          name: '最后修改人',
          key: 'lastUpdator',
        },
        {
          name: '最后修改时间',
          key: 'lastUpdateDt',
          type: 'date',
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.params.appCode = node.appCode
      this.params.category = node.code
      this.pageFind()
    },
    addForm() {
      // 新增表单的时候，新增PC表单的同时，后端会同时生成移动端表单
      AddForm().then((form) => {
        const bpmForm = {
          name: form.name,
          // TODO: 改成对接应用中心
          appCode: form.appCode,
          formKey: form.moduleKey,
          category: form.category,
          bos: [],
          bizDefinitionIdList: [],
          id: '',
          description: form.description,
          formType: 'pc',
        }
        bpmForm.bizDefinitionIdList = form.bos.map((item) => item.id)
        formModuleDesign({
          formId: '',
          formDefId: '',
          formKey: form.moduleKey,
          isModule: true,
          addBpmForm: { ...bpmForm },
        }).then(() => {
          this.pageFind()
        })
      })
    },
    edit(row, type = 'pc') {
      const bpmForm = {
        name: '',
        appCode: '',
        formKey: '',
        bos: [],
        bizDefinitionIdList: [],
        id: '',
        description: '',
        formType: type,
      }
      formModuleDesign({
        formId: row.id,
        formKey: row.moduleKey,
        formDefId: row.defId,
        isModule: true,
        addBpmForm: { ...bpmForm },
      }).then(() => {
        this.pageFind()
      })
    },
    toRuleConfig(row) {
      this.$router.push({
        name: 'ruleDefinition',
        params: {
          formDefinitionId: row.id,
        },
      })
    },
    updateMobileForm(row) {
      this.loading = true
      formCenterApi
        .updateMobileForm(row.id)
        .then(() => {
          this.$message.success('更新成功')
        })
        .finally(() => {
          this.loading = false
        })
    },
    copyForm(row) {
      CopyForm().then((form) => {
        if (form.formKey) {
          this.loading = true
          formCenterApi
            .copyForm({
              formDefinitionId: row.id,
              formKey: form.formKey,
              name: form.name,
              category: form.category,
            })
            .then(() => {
              this.$message.success('复制成功')
              this.pageFind()
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    },
    gotoPermission(row) {
      this.$router.push({
        name: 'permissionDesign',
        query: {
          formKey: row.formKey,
        },
      })
    },
    async editBo(row) {
      try {
        const boList = await formCenterApi.getModuleFormBoRela(row.id)
        // TODO: 这里由于后端还没存名称，所以后期要通过接口获取名称
        const _boList = boList.map((item, index) => {
          return {
            id: item.bizDefinitionId,
            name: '已选建模' + (index + 1),
          }
        })
        const formData = await AddForm({
          data: {
            name: row.name,
            appCode: row.appCode,
            formKey: row.moduleKey,
            category: row.category,
          },
          boList: _boList,
        })
        await formCenterApi.updateModuleFormBo({
          formModuleId: row.id,
          bizDefinitionIdList: formData.bos.map((item) => item.id),
        })
        this.$message.success('建模关系更新成功')
      } catch (error) {
        this.$message.error('建模关系更新失败')
      }
    },
    preview(val) {
      console.log(val)
      const routerData = this.$router.resolve({
        name: 'formPreview',
        params: {
          formKey: val.moduleKey,
        },
      })
      window.open(routerData.href, '_blank')
    },
    version(row) {
      FormVersion({ formKey: row.formKey }).then((row) => {
        this.pageFind()
      })
    },
    publish(row) {
      PublishFormModule().then((form) => {
        formCenterApi.pushlishFormModule({ id: row.id, updateAll: form.updateAll }).then(() => {
          this.$message.success('发布成功')
          this.pageFind()
        })
      })
    },
    pageFind() {
      this.loading = true
      formCenterApi
        .getFormModuleList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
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
<style lang="scss" scoped>
.model-container {
  height: 100%;
  overflow: hidden;
}
</style>
