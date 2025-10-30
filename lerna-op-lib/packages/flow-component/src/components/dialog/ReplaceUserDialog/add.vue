<template>
  <el-dialog v-form :title="title" :visible.sync="dialogVisible" append-to-body :modal="false">
    <div>系统识别到原单有审核人离职了，需要您选择其工作交接人</div>
    <el-table :data="tableData" style="width: 100%; margin-top: 16px">
      <el-table-column prop="departmentName" label="原审核人部门" width="180"></el-table-column>
      <el-table-column prop="positionName" label="原审核人岗位" wdith="180"></el-table-column>
      <el-table-column prop="name" label="原审核人"></el-table-column>
      <el-table-column prop="newUser" label="新审核人">
        <template slot-scope="scope">
          <op-user-selector
            :appendToBody="true"
            v-model="scope.row.newUser"
            :single="signle"
            :config="{
              account: `tableData[${scope.$index}].newAccount`,
            }"
          />
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="onConfirm">提交</el-button>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref } from 'vue-demi'
import { Message } from 'element-ui'
import ucApi from '@/api/uc'

export default defineComponent({
  name: 'ReplaceUserDialog',
  props: {
    userNoList: {
      type: Array,
      default: () => {
        return []
      },
    },
    title: {
      type: String,
      default: '选择后面节点审核人',
    },
    // all: 全部都要替换, one: 至少一个替换, none: 可以不替换
    replaceType: {
      type: String,
      default: 'all',
    },
    single: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { emit }) {
    const dialogVisible = ref(false)
    const tableData = ref([])
    const userList = ref([])
    ucApi
      .getUserPageListByConToPost({
        accountList: props.userNoList || [],
        orgId: '1',
      })
      .then(res => {
        userList.value = res
        const leaveUsers = res.filter(x => x.status == 5)
        tableData.value = leaveUsers.map(x => {
          return {
            newUser: '',
            newAccount: '',
            ...x,
          }
        })
        if (leaveUsers.length > 0) {
          dialogVisible.value = true
        } else {
          emit('returnValue', null)
          close()
        }
      })

    const close = () => {
      dialogVisible.value = false
      emit('close')
    }
    const onConfirm = () => {
      if (props.replaceType === 'all' && tableData.value.some(x => !x.newUser)) {
        return Message.error('请选择新审核人')
      } else if (props.replaceType === 'one' && tableData.value.every(x => !x.newUser)) {
        return Message.error('请至少选择一个新审核人')
      }

      const newUserNameList = []
      const newUserNoList = []

      userList.value.forEach(item => {
        const replaceItem = tableData.value.find(x => x.account === item.account)
        if (replaceItem) {
          if (replaceItem.newAccount) {
            newUserNameList.push(...replaceItem.newUser.split(','))
            newUserNoList.push(...replaceItem.newAccount.split(','))
          }
        } else {
          newUserNameList.push(item.name)
          newUserNoList.push(item.account)
        }
      })

      const value = {
        replceList: tableData.value,
        originUserNoList: userList.value.map(x => x.account),
        originUserNameList: userList.value.map(x => x.name),
        newUserNameList,
        newUserNoList,
      }
      emit('returnValue', value)
      close()
    }
    return {
      dialogVisible,
      tableData,
      close,
      onConfirm,
    }
  },
})
</script>
