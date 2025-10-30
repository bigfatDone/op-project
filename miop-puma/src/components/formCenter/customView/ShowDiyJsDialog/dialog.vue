<template>
  <el-dialog
    title="编写显示脚本"
    :close-on-click-modal="false"
    :visible.sync="dialogVisible"
    width="80%"
    :append-to-body="true"
  >
    <div v-if="dialogVisible">
      <el-row>
        <el-col :span="8">
          <el-card shadow="never">
            <BoDataSelectTree :boDefData="boDefData" @node-click="handleNodeClick"></BoDataSelectTree>
          </el-card>
        </el-col>
        <el-col :span="16">
          <div class="w-full h-80">
            <MonacoEditor language="javascript" v-model="showDiyjs" ref="codeEditor"></MonacoEditor>
          </div>
        </el-col>
      </el-row>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </span>
  </el-dialog>
</template>
<script>
import MonacoEditor from '@/components/common/MonocoEditor'
import BoDataSelectTree from '../../compoments/BoDataSelectTree.vue'
export default {
  name: 'show-diy-dialog',
  components: {
    MonacoEditor,
    BoDataSelectTree,
  },
  props: {
    boDefData: {
      type: Object,
      default: () => {},
    },
    diyJs: {
      type: String,
      default: '',
    },
  },
  created() {
    this.showDiyjs = this.diyJs
  },
  mounted() {},
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', this.showDiyjs)
      this.handleClose()
    },
    handleNodeClick(data, treeNode) {
      let isMain = treeNode.parent.data.nodeType == 'main'
      let isSub = treeNode.parent.data.nodeType == 'sub'
      let isTable = !treeNode.parent.data.nodeType
      let path = ''
      if (isMain) {
        path = 'formVm.data.' + data.path + '.' + data.name
      }
      if (isSub) {
        path = 'item.' + data.name
      }
      if (isTable) {
        path = data.path
      }
      this.insert(path)
    },
    //统计函数相关配置
    async insert(myValue) {
      if (myValue) {
        this.$refs.codeEditor.insertText(myValue)
      }
    },
  },
  data() {
    return {
      dialogVisible: true,
      showDiyjs: '',
    }
  },
}
</script>
