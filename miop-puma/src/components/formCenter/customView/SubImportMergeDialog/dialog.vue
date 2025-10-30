<template>
  <el-dialog
    title="子表导入数据合并编辑器"
    :visible.sync="dialogVisible"
    width="800px"
    :append-to-body="true"
    :close-on-click-modal="false"
  >
    <div v-if="dialogVisible">
      <div class="w-full h-80">
        <MonacoEditor v-model="funcExp" language="javascript"></MonacoEditor>
      </div>
      <p class="help-tag">
        在编辑器中可以编写JS代码，实现子表导入时原有数据和导入数据的合并处理逻辑。
        需要定义一个JS方法，该方法有两个入参，第一个入参为原有数据（类型为数组），
        第二个参数为导入的数据（类型为数组），该方法需要返回一个新的数组。示例代码如下：
      </p>
      <pre>
      function(rows, importRows){
        //TODO 数据合并的逻辑处理，例如简单的合并两个数组
        const newRows = rows.concat(importRows);
        return newRows;
      }
      </pre>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="sure">确定</el-button>
      <el-button @click="handleClose">取消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import MonacoEditor from '@/components/common/MonocoEditor'
const Base64 = require('js-base64').Base64

export default {
  name: 'sub-import-merge-dialog',
  components: {
    MonacoEditor,
  },
  props: ['expression'],
  data() {
    return {
      funcExp: null,
      dialogVisible: true,
    }
  },
  created() {
    this.funcExp = Base64.decode(this.expression)
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    // 点击确定按钮
    sure() {
      const expInBase64 = Base64.encode(this.funcExp)
      this.$emit('returnValue', expInBase64)
      this.handleClose()
    },
  },
}
</script>

<style lang="scss" scoped>
.help-tag {
  display: block;
  margin-top: 20px;
  padding: 10px;
  border: 1px solid #faecd8;
  background: #fdf6ec;
  color: #e6a23c;
  border-radius: 5px;
  font-size: 13px;
  line-height: 19px;
}
</style>
