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
                <el-input v-model="params.formKey" placeholder="请输入表单Key" clearable></el-input>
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
        <OpColumn label="操作" fixed="right" :width="170">
          <template slot-scope="scope">
            <div>
              <el-dropdown size="mini">
                <el-button @click="preview(scope.row)">
                  预览<i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item>
                    <el-button type="text" @click="edit(scope.row, 'h5')">修改手机端表单</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button type="text" @click="updateMobileForm(scope.row)">更新手机表单</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item
                    ><el-button type="text" @click="toRuleConfig(scope.row)">规则定义配置</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item
                    ><el-button type="text" @click="gotoPermission(scope.row)">查看关联权限</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item
                    ><el-button type="text" @click="copyForm(scope.row)" class="w-full text-left">复制</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item
                    ><el-button type="text" @click="editBo(scope.row)" class="w-full text-left">修改建模关系</el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
              <el-popconfirm :title="`确定发布${scope.row.name}的新版本吗?`" @confirm="publish(scope.row)">
                <el-button class="ml-2" slot="reference" type="primary">发布新版</el-button>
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
import FormDesigner from './components/formDesignDialog'
import AddForm from './components/AddForm'
import CopyForm from './components/CopyForm'
import FormVersion from './components/FormVersion'
export default {
  name: 'formManager',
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
        formKey: '',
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
        { name: '关键字', key: 'formKey' },
        {
          name: '版本',
          key: 'mainVersion',
          template: (h, props) => {
            return (
              <div>
                <el-tag>主版本:{props.row.mainVersion || 0}</el-tag>
                <el-tag
                  class="ml-4 cursor-pointer"
                  onClick={() => {
                    this.version(props.row)
                  }}
                >
                  版本管理{props.row.versionCount}
                </el-tag>
              </div>
            )
          },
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
          formKey: form.formKey,
          category: form.category,
          bos: [],
          bizDefinitionIdList: [],
          id: '',
          description: form.description,
          formType: 'pc',
        }
        bpmForm.bizDefinitionIdList = form.bos.map((item) => item.id)
        FormDesigner({
          formId: '',
          formDefId: '',
          formKey: form.formKey,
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
      FormDesigner({
        formId: row.id,
        formKey: row.formKey,
        formDefId: row.defId,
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
        const boList = await formCenterApi.getFormBoRela(row.id)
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
            formKey: row.formKey,
            description: row.description,
            appCode: row.appCode,
          },
          boList: _boList,
        })
        await formCenterApi.updateFormBo({
          formDefinitionId: row.id,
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
          formKey: val.formKey,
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
      formCenterApi.pushlishForm(row.id).then(() => {
        this.$message.success('发布成功')
        this.pageFind()
      })
    },
    pageFind() {
      this.loading = true
      formCenterApi
        .getFormList({ ...this.params })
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
