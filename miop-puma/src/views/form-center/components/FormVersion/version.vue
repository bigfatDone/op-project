<template>
  <el-dialog
    title="表单版本"
    :visible.sync="dialogVisible"
    width="1000px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <OpTable :data="tableData" :loading="loading" :maxHeight="500">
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
      <OpColumn label="操作" fixed="right" :width="520">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="preview(scope.row)">预览</el-button>
            <el-button type="text" :disabled="scope.row.versionType === 'MASTER'" @click="setMainVersion(scope.row)"
              >设为主版本</el-button
            >
            <el-button type="text" :disabled="scope.row.versionType === 'MASTER'" @click="edit(scope.row)"
              >修改PC</el-button
            >
            <el-button type="text" :disabled="scope.row.versionType === 'MASTER'" @click="edit(scope.row, 'h5')"
              >修改H5</el-button
            >
            <el-button type="text" :disabled="scope.row.versionType === 'MASTER'" @click="updateMobileForm(scope.row)"
              >更新H5</el-button
            >
            <el-button type="text" @click="downloadJSON(scope.row)">下载JSON</el-button>
            <el-button type="text" @click="toRuleConfig(scope.row)">规则定义配置</el-button>
            <input
              type="file"
              :ref="'file' + scope.row.id"
              style="display: none"
              accept=".json"
              @change="importConfig($event, scope.row)"
            />
            <el-popconfirm class="mx-1" :title="`确定导出配置到当前版本吗?`" @confirm="clickImportConfig(scope.row)">
              <el-tooltip effect="dark" content="导入diyjs和规则配置" placement="top" slot="reference">
                <el-button type="text">导入</el-button>
              </el-tooltip>
            </el-popconfirm>
            <el-tooltip effect="dark" content="导出diyjs和规则配置" placement="top" slot="reference">
              <el-button type="text" @click="exportConfig(scope.row)">导出</el-button>
            </el-tooltip>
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
  </el-dialog>
</template>
<script>
import formCenter from '@/api/formCenter'
import { defineComponent } from 'vue'
import dataFilter from '@/filters/date'
import handleSearchSetup from '@/setup/views/handleSearch'
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import { versionType } from '../config'
import { downloadJson, getLabelInOptions } from '@/helper/tool'
import FormDesigner from '../formDesignDialog'

defineComponent
export default defineComponent({
  components: {
    OpTable,
    OpColumn,
  },
  props: ['formKey'],
  setup(props) {
    const tableHeader = [
      { name: 'ID', key: 'id', width: 180 },
      { name: '关键字', key: 'formKey' },
      {
        name: '版本类型',
        key: 'versionType',
        template: (h, prop) => {
          const value = prop.row.versionType
          let name = getLabelInOptions(value, versionType)
          return h(
            'el-tag',
            {
              props: {
                type: value === 'MASTER' ? 'success' : 'warning',
              },
            },
            name
          )
        },
      },
      { name: '版本号', key: 'version' },
    ]
    const searchSetup = handleSearchSetup(
      {
        formKey: props.formKey,
      },
      formCenter.getFormVersionList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  data() {
    return {
      dialogVisible: true,
    }
  },
  created() {},
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('returnValue')
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
    preview(val) {
      const routerData = this.$router.resolve({
        name: 'formPreview',
        params: {
          formKey: val.formKey,
        },
        query: {
          formId: val.id,
        },
      })
      window.open(routerData.href, '_blank')
    },
    setMainVersion(row) {
      formCenter.changeFormVersion(row.id).then((res) => {
        this.$message.success(`已切换版本${row.version}为主版本`)
        this.pageFind()
      })
    },
    exportConfig(row) {
      formCenter.exportFormConfig(row.id).then((res) => {
        // 将res数据转换为json文件
        const json = JSON.stringify(res)
        const name = `${row.formKey}_${row.version}`

        downloadJson(json, name)
      })
    },
    clickImportConfig(row) {
      this.$refs['file' + row.id].click()
    },
    importConfig(event, row) {
      const target = event.target
      const file = target.files[0]

      formCenter.importFormConfig({ file, formInstanceId: row.id }).then((res) => {
        this.$message.success('导入成功')
      })
    },
    downloadJSON(row) {
      formCenter
        .getByIdForm({
          id: row.id,
          clientType: 'PC',
        })
        .then((res) => {
          const text = res.content
          const jsonFileName = res.name
          const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(text)}`
          const eleLink = document.createElement('a')
          eleLink.download = `${jsonFileName}_${res.version}-${dataFilter(new Date().valueOf())}.json`
          eleLink.style.display = 'none'
          eleLink.setAttribute('href', dataStr)
          // 触发点击
          document.body.appendChild(eleLink)
          eleLink.click()
          // 然后移除
          document.body.removeChild(eleLink)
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
        formDefId: row.formDefinitionId,
        addBpmForm: { ...bpmForm },
        isVersion: true,
      })
    },
    updateMobileForm(row) {
      this.loading = true
      formCenter
        .updateMobileInstanceForm({ id: row.id })
        .then(() => {
          this.$message.success('更新成功')
        })
        .finally(() => {
          this.loading = false
        })
    },
    toRuleConfig(row) {
      this.handleClose()
      this.$router.push({
        name: 'ruleDefinition',
        params: {
          formDefinitionId: row.formDefinitionId,
        },
        query: {
          formInstanceId: row.id,
        },
      })
    },
  },
})
</script>
