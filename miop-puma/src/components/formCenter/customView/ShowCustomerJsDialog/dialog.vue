<template>
  <el-dialog
    title="自定义运行脚本设置"
    :close-on-click-modal="false"
    :visible.sync="dialogVisible"
    fullscreen
    width="80%"
    v-el-drag-dialog
    :append-to-body="true"
  >
    <div v-if="dialogVisible">
      <el-row>
        <el-col :span="8">
          <el-card shadow="never">
            <BoDataSelectTree :boDefData="boDefData" @node-click="handleNodeClick" height="540px"></BoDataSelectTree>
          </el-card>
        </el-col>
        <el-col :span="16">
          <div>
            <p>只需要填写function内的业务逻辑 内置参数有</p>
            <code>
              function(req,data,i18n,Message,Loading,formVm,_this){
              <br />// 业务逻辑代码 <br />// req 异步请求封装 可以查看带中的request.js <br />// i18n 国际化对象
              i18n.t('login.login'); // data 在线表单数据对象 <br />// Message, Loading 分别ElementUI 的message 和
              loading组件 <br />// formVm form的vue实例对象 使用如下 <br />// formVm.data 表单数据 <br />//
              formVm.$t('login.login') 国际化 <br />// _this 当前控件的vue对象 _this.inputVal 控件绑定的model值 <br />}
              // 如果是设置树控件的脚本 多三个参数 nodeData节点数据 ,node节点对象,treeComponent 树组件对象
            </code>
            <p>如果设置了输入框 返回值将直接绑带到输入框中</p>
          </div>
          <div class="w-full h-80">
            <MonacoEditor language="javascript" v-model="customerJs" ref="codeEditor"></MonacoEditor>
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
    this.customerJs = this.diyJs
  },
  mounted() {},
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', this.customerJs)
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
        path = 'formVm.data.' + data.path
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
      customerJs: '',
    }
  },
}
</script>
