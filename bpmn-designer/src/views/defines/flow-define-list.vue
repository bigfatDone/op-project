<template>
<el-main>
<el-card v-for="item in defineList" :key="item.id">
  <template #header>
    <span>{{item.name}}</span>
    <el-button style="float: right; padding: 3px 0" type="text" @click="startFlow(item)">发起流程</el-button>
  </template>
  <div>
    <el-descriptions direction="vertical" :column="4" border>
      <el-descriptions-item label="所属应用">{{ item.tenantId }}</el-descriptions-item>
      <el-descriptions-item label="关键字">{{ item.modelKey }}</el-descriptions-item>
      <el-descriptions-item label="表单key" :span="2">{{ item.formKey }}</el-descriptions-item>
      <el-descriptions-item label="备注">
        <el-tag size="small">{{ item.category }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="ID">{{ item.id }}</el-descriptions-item>
    </el-descriptions>
  </div>
</el-card>
</el-main>
</template>

<script>
import {Process} from "@/api";
import Mixin from "@/views/mixin";
import WXAuth from "@/views/mixins/WXAuth";

export default {
  name: "flow-define-list",
  mixins: [Mixin, WXAuth],
  data() {
    return {
      defineList: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        orderDescs: [
          {
            col: 'DEPLOY_TIME_',
            desc: true,
          },
        ],
      },
    }
  },
  mounted() {
    this.getDefineList()
  },
  methods: {
    async getDefineList() {
      const { status, data } = await this.$request().post(
        Process.pageFindByCriteria,
        this.params
      )
      this.defineList = data.records
    },
    startFlow(item) {
      this.$router.push({
        path: '/workflow/startFlow',
        query: {
          flowKey: item.modelKey,
          flowId: item.id
        }
      })
    }
  }

}
</script>

<style scoped>
::v-deep .el-card{
  margin-bottom: 10px;
}
</style>
