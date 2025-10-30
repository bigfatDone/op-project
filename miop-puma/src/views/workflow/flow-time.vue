<template>
  <el-container class="business-container">
    <el-main style="overflow: hidden">
      <TableSearch>
        <template #simple>
          <el-form label-width="0px">
            <el-col :span="4">
              <el-form-item>
                <TagSelector v-model="params.category"></TagSelector>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item>
                <el-input v-model="params.modelKey" placeholder="请输入流程模型Key" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item>
                <el-date-picker
                  style="width: 100%"
                  v-model="params.times"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd HH:mm:ss"
                ></el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-button plain type="primary" :loading="loading" @click="exportEndInfo()"
                >导出办结流程处理记录</el-button
              >
              <el-button plain type="primary" :loading="loading" @click="exportAllInfo()">导出所有处理记录</el-button>
            </el-col>
          </el-form>
        </template>
      </TableSearch>
    </el-main>
  </el-container>
</template>
<script>
import { TableSearch } from '@/components/common/TableWrap'
import TagSelector from '@/components/selector/TagSelector'
import TaskApi from '@/api/workflow/task'
import { downloadBlob } from '@/helper/tool'
export default {
  components: {
    TableSearch,
    TagSelector,
  },
  name: 'flowTime',
  data() {
    return {
      loading: false,
      params: {
        category: '',
        modelKey: '',
        times: [],
      },
    }
  },
  methods: {
    exportAllInfo(status) {
      if (!this.params.category) {
        this.$message.warning('请选择标签')
        return
      } else if (!this.params.times || this.params.times.length == 0) {
        this.$message.warning('请选择开始结束时间')
        return
      }
      this.loading = true
      const params = {
        category: this.params.category,
        modelKeys: [this.params.modelKey],
        startTime: this.params.times[0],
        endTime: this.params.times[1],
      }
      if (status) {
        params.status = status
      }
      TaskApi.tiemExport(params).then((res) => {
        const date =
          new Date().getFullYear() +
          '' +
          (new Date().getMonth() + 1) +
          '' +
          new Date().getDate() +
          '' +
          new Date().getHours()
        const fileName = '补贴节点用时明细表' + date + '.xlsx'
        downloadBlob(res, fileName)
        this.loading = false
      })
    },
    exportEndInfo() {
      this.exportAllInfo(['END'])
    },
  },
}
</script>
<style lang="scss" scoped>
.business-container {
  height: 100%;
  overflow: hidden;
}
</style>
