<template>
  <el-dialog
    title="修改"
    :visible.sync="dialogVisible"
    width="85%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm v-model="form" :formConfig="formConfig"></SchemaForm>
    <template v-for="(item, index) in form.archiveDictList">
      <div :key="`${item.sourceChannel}${index}`">
        <SchemaForm :ref="`schemaForm${index}`" v-model="form.archiveDictList[index]" :formConfig="archiveFormConfig">
          <template #row>
            <el-col :span="1" @click.native="addConfig">
              <svg-icon icon-class="add" class="text-2xl mt-2.5"></svg-icon>
            </el-col>
            <el-col :span="1" @click.native="removeConfig(index)" v-if="form.archiveDictList.length > 1">
              <svg-icon icon-class="minus" class="text-2xl mt-2.5 text-commonRed"></svg-icon>
            </el-col>
          </template>
        </SchemaForm>
      </div>
    </template>

    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { booleanOptions } from '@/helper/constant'
export default {
  components: {
    SchemaForm,
  },
  props: {
    id: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: false,
      subAppChannelList: [],
      form: {
        subAppId: '',
        archiveDictList: [
          {
            channel: '',
            customerSource: '',
            sourceChannel: '',
            requestGrabOrderPool: '',
          },
        ],
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '子应用ID',
              key: 'subAppId',
              rules: [{ required: true, message: '请输入子应用id' }],
              span: 12,
              disabled: true,
            },
          ],
        ],
      },
    }
  },
  computed: {
    archiveFormConfig({ subAppChannelList }) {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '访问渠道',
              options: subAppChannelList,
              key: 'channel',
              span: 6,
            },
            {
              type: 'input',
              label: '客户来源渠道',
              key: 'customerSource',
              rules: [{ required: true, message: '请输入客户来源渠道' }],
              span: 6,
            },
            {
              type: 'input',
              label: '来源渠道编码',
              key: 'sourceChannel',
              rules: [{ required: true, message: '请输入来源渠道编码' }],
              span: 6,
            },
            {
              type: 'select',
              label: '是否请求抢单池',
              key: 'requestGrabOrderPool',
              options: booleanOptions,
              span: 4,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.dialogVisible = true
    this.form.subAppId = this.id
    this.form.archiveDictList = Object.assign(this.form.archiveDictList, this.data)
    this.initOptions()
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      const _validates = []
      for (let ref in this.$refs) {
        _validates.push(this.$refs[ref][0].validate())
      }
      Promise.all(_validates).then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
    initOptions() {
      this.$store.dispatch('appCenter/getSubAppChannelList').then((res) => {
        this.subAppChannelList = res
      })
    },
    addConfig() {
      this.form.archiveDictList.push({
        channel: '',
        customerSource: '',
        sourceChannel: '',
        requestGrabOrderPool: '',
      })
    },
    removeConfig(index) {
      this.form.archiveDictList.splice(index, 1)
    },
  },
}
</script>
