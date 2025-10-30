<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="1200px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="schemaForm overflow-y-auto overflow-x-hidden px-2">
      <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
        <template>
          <el-form-item class="mt-3" label="可发送时段(cron)">
            <el-input v-model="form.timingPeriod" :disabled="type === 'view'"></el-input>
            <p class="mt-1 mb-0">用于控制模板的可发送时间段，留空则是无限制，【* * 8-21 * * ?】表示8:00~21:00</p>
          </el-form-item>
          <el-divider>渠道推送方式</el-divider>
          <div v-if="type !== 'view'">
            <div v-for="(item, index) in form.pushTypeList" :key="index + 1">
              <el-form-item
                class="mt-3"
                label="渠道类型/通道能力/推送类型"
                :prop="`pushTypeList.${index}.channelType_channel_pushType`"
                :rules="{
                  type: 'array',
                  required: true,
                  message: '不能为空',
                  trigger: 'change',
                }"
              >
                <el-cascader
                  v-model="item.channelType_channel_pushType"
                  :options="pushTypeData"
                  @change="handleChange($event, index)"
                  class="w-full"
                ></el-cascader>
              </el-form-item>
              <el-form-item class="mt-3" label="推送参数">
                <el-input type="textarea" v-model="item.params"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="描述">
                <el-input v-model="item.description"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="操作">
                <el-button type="primary" icon="el-icon-close" @click="destroyPushType(index)">删除当前项</el-button>
              </el-form-item>
              <el-form-item class="mt-3" label="">
                <el-button icon="el-icon-check" @click="newPushType()">添加一个</el-button>
              </el-form-item>
            </div>
          </div>
        </template>
      </SchemaForm>

      <OpTable :data="form.pushTypeList" v-if="type === 'view'" :maxHeight="300">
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
      </OpTable>
    </div>
    <div slot="footer" v-if="type !== 'view'">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import SchemaForm from '@/components/form/SchemaForm'
import messageCenterApi from '@/api/messageCenter'
export default {
  components: {
    OpTable,
    OpColumn,
    SchemaForm,
  },
  props: {
    type: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: true,
      pushTypeData: [],
      form: {
        pushTypeList: [
          {
            channelType: '',
            pushType: '',
            channel: '',
            params: '',
            description: '',
            channelType_channel_pushType: [],
          },
        ],
      },
      formConfig: {
        labelWidth: '200px',
        formItemList: [
          [
            {
              type: 'input',
              label: '系统',
              key: 'sysPlatform',
              rules: [{ required: true, message: '请输入系统' }],
              disabled: this.type === 'view',
              span: 24,
            },
            {
              type: 'input',
              label: '模块',
              key: 'sysModule',
              rules: [{ required: true, message: '请输入模块' }],
              disabled: this.type === 'view',
              span: 24,
            },
            {
              type: 'input',
              label: '节点',
              key: 'sysNode',
              rules: [{ required: true, message: '请输入节点' }],
              disabled: this.type === 'view',
              span: 24,
            },
            {
              type: 'select',
              label: '推送节点分类',
              key: 'sysNodeCategory',
              rules: [{ required: true, message: '请选择推送节点分类' }],
              disabled: this.type === 'view',
              span: 24,
              options: [{ value: 'DEFAULT', label: '默认' }],
            },
            {
              type: 'input',
              label: '标题',
              key: 'title',
              rules: [{ required: true, message: '请输入标题' }],
              disabled: this.type === 'view',
              span: 24,
            },
            {
              type: 'input',
              label: '模板内容',
              key: 'content',
              rules: [{ required: true, message: '请输入模板内容' }],
              disabled: this.type === 'view',
              span: 24,
              subtype: 'textarea',
            },
            {
              type: 'input',
              label: '模板描述',
              key: 'description',
              disabled: this.type === 'view',
              span: 24,
            },
            {
              type: 'input',
              label: '阈值',
              key: 'threshold',
              disabled: this.type === 'view',
              span: 24,
            },
          ],
        ],
      },
      tableHeader: [
        { name: '渠道类型', width: 120, key: 'channelType' },
        { name: '通道能力', width: 120, key: 'channel' },
        { name: '推送类型', width: 120, key: 'pushType' },
        { name: '编码', key: 'code', showTooltip: true },
        { name: '推送参数', key: 'params' },
        { name: '描述', width: 120, key: 'description' },
      ],
    }
  },
  created() {
    this.fetchPushTypeDataFun()
    if (this.type != 'add') {
      this.getMessageTemplate(this.data.id)
    }
  },
  methods: {
    deleteChildren(arr) {
      let childs = arr
      for (let i = childs.length; i--; i > 0) {
        if (childs[i].children) {
          if (childs[i].children.length) {
            this.deleteChildren(childs[i].children)
          } else {
            delete childs[i].children
          }
        }
      }
      return arr
    },
    getMessageTemplate(id) {
      messageCenterApi
        .getMessageTemplate({ id })
        .then((res) => {
          for (let item of res.pushTypeList) {
            if (item.pushType) {
              item.channelType_channel_pushType = [item.channelType, item.channel, item.pushType]
            } else {
              item.channelType_channel_pushType = [item.channelType, item.channel]
            }
          }
          this.form = res
        })
        .catch((res) => {
          console.info('error: ' + JSON.stringify(res))
        })
    },
    fetchPushTypeDataFun() {
      messageCenterApi
        .getFetchPushTypeData({ searchConditions: null })
        .then((res) => {
          this.deleteChildren(res)
          this.pushTypeData = res
        })
        .catch((res) => {
          console.info('error: ' + JSON.stringify(res))
          this.$Message.error('查询渠道能力错误!')
        })
    },
    handleChange(value, index) {
      this.form.pushTypeList[index].channelType = value[0]
      this.form.pushTypeList[index].channel = value[1]
      if (value.length > 2) {
        this.form.pushTypeList[index].pushType = value[2]
      } else {
        this.form.pushTypeList[index].pushType = ''
      }
    },
    newPushType() {
      this.form.pushTypeList.push({
        channelType: '',
        pushType: '',
        channel: '',
        params: '',
        description: '',
        channelType_channel_pushType: [],
      })
    },
    destroyPushType(index) {
      if (this.form.pushTypeList.length == 1) {
        this.$message.info('至少保留一条记录!')
        return
      }
      this.form.pushTypeList.splice(index, 1)
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
  },
}
</script>
<style scoped lang="scss">
.schemaForm {
  max-height: 500px;
}
</style>
