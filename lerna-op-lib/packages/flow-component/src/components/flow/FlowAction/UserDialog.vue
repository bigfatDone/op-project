<template>
  <el-dialog title="选择处理人" :visible.sync="dialogVisible" width="40%" append-to-body>
    <el-form :model="form" v-form label-position="left">
      <el-alert v-if="desc" type="warning" :closable="false" class="tips">
        {{ desc }}
      </el-alert>
      <el-alert v-if="extraDesc" :closable="false" class="tips">
        {{ extraDesc }}
      </el-alert>
      <template v-if="nextActivityNodeList && nextActivityNodeList.length && form.list.length > 0">
        <el-form-item
          label-width="200px"
          v-for="(activity, idx) in nextActivityNodeList"
          :key="idx"
          :label="activity.name + '：'"
        >
          <op-user-selector
            :appendToBody="true"
            v-model="form.list[idx].name"
            :single="false"
            :config="{
              id: `form.list[${idx}].userId`,
              name: `form.list[${idx}].name`,
              orgNo: `form.list[${idx}].orgNo`,
            }"
          />
        </el-form-item>
      </template>
      <el-form-item label-width="120px" label="接收人:" v-else>
        <op-user-selector
          :appendToBody="true"
          v-model="form.name"
          :single="false"
          :config="{
            id: 'form.userId',
            name: 'form.name',
            orgNo: 'form.orgNo',
          }"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="onConfirm">提交</el-button>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 人员弹窗目前有2个场景
 * 1、通过script动态触发默认弹窗选人， actionType = 'SCRIPT'
 * 2、当出现下一个节点审核人失效时（找不到人或者人已经离职了），自动弹出选人窗口
 */
export default {
  name: 'UserDialog',
  data() {
    return {
      dialogVisible: false,
      form: {
        userId: null,
        name: null,
        orgNo: null,
        list: [],
      },
      type: null,
      desc: null,
      extraDesc: null,
      data: null,
      actionType: null,
      nextActivityNodeList: [],
    }
  },
  computed: {
    isNodeSelectPerson() {
      return this.actionType && this.nextActivityNodeList.length
    },
  },
  methods: {
    initForm() {
      this.form = {
        userId: null,
        name: null,
        orgNo: null,
        actionType: null,
        list: [],
      }
      this.actionType = null
      this.nextActivityNodeList = []
    },
    showDialog(type, options = null, actionType = null, config = { nextActivityNodeList: null, exceptNodes: [] }) {
      const { nextActivityNodeList, exceptNodes } = config
      this.dialogVisible = true
      this.type = type
      this.actionType = actionType
      if (nextActivityNodeList) {
        this.nextActivityNodeList = nextActivityNodeList.filter(item => !(exceptNodes || []).includes(item.id))
        nextActivityNodeList.map(_a => {
          this.form.list.push({
            activityId: _a.id,
            userId: null,
            name: null,
            orgNo: null,
            isMultiInstance: !!_a.isMultiInstance,
          })
        })
      }
      if (options && options.data && options.data.activity) {
        const { id, name } = options?.data?.activity || { id: '', name: null }
        id && name && (this.desc = options.message.replace(id, name))
      }
      if (options.extraMessage) {
        this.extraDesc = options.extraMessage
      }
    },
    // 提交转办
    onConfirm() {
      // 人员失效场景，必须选择处理人
      if (!this.form.userId && !this.actionType) {
        return this.$message.warning('必须选择接处理人！')
      }
      if (
        this.form.list &&
        this.form.list.length > 1 &&
        this.form.list.filter(item => !!item.userId).length !== this.nextActivityNodeList.length
      ) {
        return this.$message.warning('全部项必须选择接处理人！')
      }
      let nextUsers = []
      if (this.actionType && this.nextActivityNodeList.length) {
        let list = JSON.parse(JSON.stringify(this.form.list))
        // script触发的选人弹窗可以不选人，不选的话后端会默认拿流程配置的人
        const existUserList = list.reduce((prev, next) => {
          if (next.userId) {
            const activityId = next.activityId
            let len = next.userId.split(',').length
            let ids = []
            let isMultiInstances = []
            while (len) {
              ids.push(activityId)
              isMultiInstances.push(next.isMultiInstance)
              len--
            }
            next.activityId = ids.join(',')
            next.isMultiInstance = isMultiInstances
            prev.push(next)
          }
          return prev
        }, [])
        nextUsers = existUserList.map(item => this.splitToObject(item)).flat()
      } else {
        let form = JSON.parse(JSON.stringify(this.form))
        delete form.list
        nextUsers = this.splitToObject(form)
      }
      this.$emit('onConfirm', this.type, nextUsers, this.actionType)
      this.dialogVisible = false
    },
    close() {
      this.dialogVisible = false
      this.form = {
        userId: null,
        name: null,
        orgNo: null,
        list: [],
      }
    },
    splitToObject(obj) {
      let keys = Object.keys(obj)
      let list = []
      let form = Object.assign({}, obj)
      for (let formKey in form) {
        if (typeof form[formKey] === 'string') {
          form[formKey] = form[formKey].split(',')
        }
      }
      if (obj && keys && keys.length && obj[keys[0]]) {
        const count = form[keys[0]].length
        for (let i = 0; i < count; i++) {
          let item = {}
          keys.map(key => {
            item[key] = form[key][i]
          })
          list.push(item)
        }
      }
      return list
    },
  },
}
</script>

<style lang="scss" scoped>
.tips {
  margin-bottom: 12px;
}
</style>
