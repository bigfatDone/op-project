<template>
  <el-dialog :visible.sync="dialog.visible" width="60%" :title="dialog.title" destroy-on-close append-to-body>
    <el-descriptions size="medium" :column="1" border v-loading="loading">
      <el-descriptions-item label="当前表单">
        <el-button type="primary" class="el-icon-printer" size="mini" round @click="printForm"> 打印</el-button>
      </el-descriptions-item>
      <el-descriptions-item label="标题">{{ detailData.processInstanceName }}</el-descriptions-item>
      <el-descriptions-item label="流程编号">{{ detailData.processInstanceId }}</el-descriptions-item>
      <el-descriptions-item label="流程定义ID">{{ detailData.processDefinitionId }}</el-descriptions-item>
      <el-descriptions-item label="流程定义版本">{{
        detailData.processDefinitionVersionType == 'MASTER' ? '主版本' : '从版本'
      }}</el-descriptions-item>
      <el-descriptions-item label="表单formKey">{{ detailData.formKey }}</el-descriptions-item>
      <el-descriptions-item label="表单版本号">{{ detailData.formVersion }}</el-descriptions-item>
      <el-descriptions-item label="表单版本">{{
        detailData.formVersionType == 'MASTER' ? '主版本' : '从版本'
      }}</el-descriptions-item>
      <el-descriptions-item label="当前表单附件">
        <el-button type="primary" size="mini" round @click="downloadFile">下载</el-button>
      </el-descriptions-item>
    </el-descriptions>
    <div slot="footer" class="dialog-footer">
      <el-button size="mini" @click="closeDialog" plain>关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { Flow } from '../../../api'
import baseUrlInst from '@/request/baseURL'
export default {
  name: 'MsgDialog',
  data() {
    return {
      dialog: {
        title: '相关信息',
        visible: false,
      },
      data: {},
      detailData: {},
      loading: false,
      processInstanceId: '',
    }
  },
  created() {},
  methods: {
    show(data) {
      this.data = data
      this.dialog = {
        title: '相关信息',
        visible: true,
      }
      this.getDetail()
    },
    closeDialog() {
      this.dialog.visible = false
    },
    getDetail() {
      this.processInstanceId = this.data.processInstanceId || this.data.id
      this.loading = true
      Flow.getFormAndProcessInstanceExtendInfo({
        processInstanceId: this.processInstanceId,
      }).then(res => {
        this.detailData = res
        this.loading = false
      })
    },
    printForm() {
      let str = '',
        styles = document.querySelectorAll('style,link')
      for (let i = 0; i < styles.length; i++) {
        str += styles[i].outerHTML
      }
      str +=
        '<style>.print-iframe-view{width:50%!important}.inputs div:first-child{box-sizing: border-box;}.form-content__header{position:relative!important;width:100%!important;}.column-row .column-cell .cell {width: auto!important;}.commentColumn {width: 100px;}.form-content__header button {display: none;}</style>'
      let content = document.getElementById('flow-form-content').innerHTML
      let record = document.getElementById('flow-record').innerHTML
      let printData = content + record
      //创建一个iframe在负像素位置
      let w,
        doc,
        iframe = document.createElement('iframe'),
        f = document.body.appendChild(iframe)
      iframe.id = 'myIframe'
      iframe.setAttribute('style', 'position:absolute;width:0;height:0;top:-10px;left:-10px;')
      w = f.contentWindow || f.contentDocument
      doc = f.contentDocument || f.contentWindow.document
      doc.open()
      //把样式跟html字符串拼接输出给iframe
      doc.write(str + printData)
      doc.close()
      //iframe渲染完成后,开启打印,并销毁iframe
      iframe.onload = function () {
        w.print()
        setTimeout(function () {
          document.body.removeChild(iframe)
        }, 100)
      }
    },
    async downloadFile() {
      this.loading = true
      let params = {
        formKey: this.detailData.formKey,
        version: this.detailData.formVersion,
      }
      const form = await Flow.listFormAttachmentFields(params)
      const downloadParams = {
        qry: {
          rolePlatformType: 'ASSP',
          tenantId: 'ASSP',
          processInstanceParam: {
            id: { value: [this.processInstanceId], queryType: 'LIKE' },
          },
        },
        fields: form.map(item => {
          delete item.modelDesc
          return item
        }),
      }
      const data = await Flow.attachmentDownload(downloadParams)
      this.loading = false
      if (data.status) {
        this.$message.success('任务正在下载，请在【集团营销补贴 - 附件下载管理】查看')
        const asspUrl = baseUrlInst.getBaseUrl().assp
        window.open(asspUrl + '/marketSubsidyFieldsList')
      }
      if (!data.status) this.$message.error(data.message)
    },
  },
}
</script>
<style lang="scss" scoped></style>
