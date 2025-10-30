<template>
  <el-container>
    <el-form v-form>
      <el-form-item label="人员：" label-width="120px">
        <OpUserSelector v-model="user.name" :append-to-body="true" checked-status-key="account" :single="false" :config="userConfig" @onConfirm="onConfirm" />
        <div>{{ user }}</div>
      </el-form-item>
      <el-form-item label="岗位：" label-width="120px">
        <OpPositionSelector
          v-model="position.posName"
          :append-to-body="true"
          checked-status-key="id"
          :single="true"
          :config="{ id: 'position.posCode', orgNo: 'position.orgNo', orgType: 'position.orgType' }"
          @onConfirm="onConfirm"
        />
      </el-form-item>
      <el-form-item label="组织：" label-width="120px">
        <OpOrgSelector v-model="org.orgCode" :single="false" :on-change="onConfirm" />
        <div>{{ org.orgCode }}</div>
      </el-form-item>
      <el-form-item label="角色：" label-width="120px">
        <OpRoleSelector
          v-model="role.name"
          :append-to-body="true"
          checked-status-key="id"
          :single="false"
          :config="{ id: 'role.id', code: 'role.code', platformType: 'role.platformType' }"
          @onConfirm="onConfirm"
        />
      </el-form-item>
    </el-form>
  </el-container>
</template>

<script>
import FieldPannel from '@/components/common/FieldPannel/index.vue'
export default {
  name: 'UCenterSelector',
  components: {
    FieldPannel
  },
  data() {
    return {
      userConfig: {},
      show: false,
      user: {
        name: '',
        id: '',
        account: '',
        orgNo: '',
        orgType: ''
      },
      position: {
        posName: '',
        posCode: '',
        orgNo: '',
        orgType: ''
      },
      org: {
        orgName: '',
        orgCode: ['6100'],
        orgNo: '',
        orgType: ''
      },
      role: {
        name: '',
        code: '',
        platformType: ''
      }
    }
  },
  created() {},
  mounted() {
    const config = { id: 'user.id', account: 'user.account', orgNo: 'user.orgNo', orgType: 'user.orgType' }
    const _config = {}
    Object.entries(config).forEach(([key, val]) => {
      _config[key] = val
    })
    this.userConfig = _config
    setTimeout(() => {
      this.user = {
        name: '郭选,董亮,黄丙凤,徐己贵,张根',
        // id: '882045690182631424,882045714245353472,882045531696660480,882045794574663680,882046387737329664',
        account: 'OP.00616,OP.00679,OP.00127,OP.00882,OP.06804',
        orgNo: 'OPPEIN.COM,OPPEIN.COM,OPPEIN.COM,OPPEIN.COM,OPPEIN.COM',
        orgType: 'OPPEIN,OPPEIN,OPPEIN,OPPEIN,OPPEIN'
      }
    }, 2000)
  },
  methods: {
    onConfirm(users) {
      console.log(users)
    }
  }
}
</script>

<style scoped>
.el-form {
  width: 100%;
}
</style>
