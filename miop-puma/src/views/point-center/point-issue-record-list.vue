<template>
  <div>
    <TableList
      ref="TableList"
      :SearchConfig="SearchConfig"
      :TableConfig="TableConfig"
      :Resource="Resource"
      :FormConfig="FormConfig"
      :extraFormItem="extraFormItem"
    >
      <template #operate>
        <el-button el-button plain type="primary" @click="handleImport({ userBizType: 'USER' })">B端导入</el-button>
        <el-button el-button plain type="primary" @click="downTemplate({ userBizType: 'USER' })">B端下载模板</el-button>
        <el-button el-button plain type="primary" @click="handleImport({ userBizType: 'CUSTOMER' })">C端导入</el-button>
        <el-button el-button plain type="primary" @click="downTemplate({ userBizType: 'CUSTOMER' })"
          >C端下载模板</el-button
        >
      </template>
    </TableList>
  </div>
</template>
<script>
import TableList from '@/components/common/TableList'
import { SearchConfig, TableConfig, Resource, FormConfig, extraFormItem } from './config/point-issue-record-list.js'
import { getBlobData, importBlobData } from '@/api/tableList.js'
import { downloadBlob } from '@/helper/tool'
import { CreateVueFuncImport } from '@/components/common/TableList/components'

export default {
  components: { TableList },
  data() {
    return {
      form: {},
      SearchConfig: SearchConfig,
      TableConfig: TableConfig,
      Resource: Resource,
      FormConfig: FormConfig,
      extraFormItem: extraFormItem,
    }
  },
  methods: {
    handleImport(form) {
      CreateVueFuncImport({}).then((res) => {
        importBlobData('/pointscenter/points/issue/import', 'post', { ...form, file: res.fileList[0].file }).then(
          (res) => {
            this.$message.success(`导入${form.userBizType == 'USER' ? 'B端' : 'C端'}积分成功`)
            this.search()
          }
        )
      })
    },
    downTemplate(form) {
      getBlobData('/pointscenter/points/issue/import/template', 'get', { ...form }).then((res) => {
        const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
        const fileName = `${form.userBizType == 'USER' ? 'B端' : 'C端'}积分发放模板下载${date}.xlsx`
        downloadBlob(res, fileName)
      })
    },
    search() {
      this.$refs.TableList.search()
    },
  },
}
</script>
