<template>
  <div>
    <el-button type="primary" @click="show = true">选择标签</el-button>
    <el-dialog :visible.sync="show" title="选择标签" append-to-body show-close @open="onOpen">
      <op-tag-select v-bind="tagSelectData" ref="tagSelect"></op-tag-select>
      <template #footer>
        <el-button type="primary" @click="onSave">保存</el-button>
        <el-button type="danger" @click="show = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'DemoTagSelect',
  data() {
    return {
      show: false,
      tagSelectData: {
        businessType: 'commodity',
        appCode: 'OPML',
        subAppCode: 'OPMLPC002',
        businessIds: ['454545454545']
      }
    }
  },

  mounted() {},

  methods: {
    async onSave() {
      const ids = await this.$refs.tagSelect.save()
      console.log(ids)
      this.show = false
    },

    onOpen() {
      this.$nextTick(() => {
        this.$refs.tagSelect.init(['1514726320023937024'])
      })
    }
  }
}
</script>

<style scoped></style>
