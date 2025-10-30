<template>
  <el-dialog
    :title="title"
    :width="width"
    top="10vh"
    :visible.sync="visibleDialog"
    append-to-body
    style="border-radius: 12px"
    destroy-on-close
    @opened="$refs.monacoEditor.init()"
    :close-on-click-modal="false"
  >
    <el-row :gutter="10">
      <el-col :span="4">
        <h4>内置脚本代码</h4>
        <el-tree
          :data="functionOptions"
          :props="{
            children: 'children',
            label: 'label',
          }"
          default-expand-all
          @node-click="handleNodeClick"
        ></el-tree>
        <h4>节点</h4>
        <el-tree
          :data="activities"
          :props="{
            children: 'children',
            label: 'name',
          }"
          default-expand-all
          @node-click="handleClickActivities"
        ></el-tree>
      </el-col>
      <el-col :span="20">
        <monaco-editor
          ref="monacoEditor"
          v-model="scriptStrValue"
          :language="language"
          height="calc(100vh - 400px)"
        />
      </el-col>
    </el-row>

    <template #footer>
      <el-button type="info" plain @click="visibleDialog = false">关闭</el-button>
      <el-button type="primary" ref="copyBtn" @click="confirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import MonacoEditor from "@/components/common/MonacoEditor";
export default {
  name: "EditScriptDialog",
  components: { MonacoEditor },
  props: {
    title: {
      type: String,
      default: "预览",
    },
    width: {
      type: String,
      default: "80%",
    },
    language: {
      type: String,
      default: "javascript",
    },
    id: {
      type: [String, Number],
      default: "",
    },
    scriptStr: {
      type: String,
      default: null,
    },
    callback: {
      type: Function,
      default: null,
    },
    functionOptions: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      visibleDialog: false,
      scriptStrValue: "",
    };
  },
  computed: {
    activities: {
      get: function () {
        const _elements = window.bpmnInstances.elementRegistry._elements;
        const _elementsArray = []
        for (const elementsKey in _elements) {
          if (elementsKey.indexOf('Activity_')!==-1) {
            _elements[elementsKey].element.businessObject.nodeId = elementsKey
            _elements[elementsKey].element.businessObject.aliasName = this.defConfigData?.[elementsKey]?.aliasName || ''
            _elementsArray.push(_elements[elementsKey].element.businessObject)
          }
        }
        return _elementsArray;
      },
      set: function (val) {
        this.activities = val;
      }
    },
  },
  mounted() {
    this.show();
  },
  methods: {
    show(id, scriptStr, callback = null) {
      // this.id = id
      // this.scriptStr = scriptStr
      this.visibleDialog = true;
      this.scriptStrValue = this.scriptStr;
      console.log(this.scriptStrValue);
      // this.callback = callback
    },
    confirm() {
      if (!this.id) return this.__Error("数据异常，刷新页面重试, 缺少id索引！");
      if (this.callback && typeof this.callback == "function") {
        const isCan = this.callback(this.scriptStrValue);
        if (!isCan) return;
      }
      // this.$emit('on-confirm', this.id, this.scriptStrValue)
      this.$emit("returnValue", { id: this.id, [this.id]: this.scriptStrValue });
      this.visibleDialog = false;
    },
    async insert(myValue) {
      if (myValue) {
        this.$refs.monacoEditor.insertText(myValue);
      }
    },
    handleNodeClick(data) {
      this.insert(data.value);
    },
    handleClickActivities(data) {
      this.insert(`"${data.id}"`)
    }
  },
};
</script>

<style scoped></style>
