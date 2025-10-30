<template>
  <div>
    <template v-if="!readonly">
      <br />
      <div :id="id"></div>
    </template>
    <div v-else v-html="desc"></div>
  </div>
</template>
<script>
import wangEditor from "wangeditor";

export default {
  name: "SimpleEditor",
  props: ["desc", "isClear", "height", "id", "readonly", "placeholder"],
  model: {
    prop: "desc",
    event: "change"
  },
  data() {
    return {
      editor: null,
      editorData: ""
    };
  },
  components: {},
  watch: {
    //判断用户是否清除编辑器缓存
    isClear(val) {
      if (val) {
        this.editor.txt.clear();
      }
    },
    //接收父组件传递过来的值
    desc(value) {
      // console.log("desc", value);
      //判断父组件传递过来的值跟当前编辑器内容是否一样
      if (value != this.editor.txt.html()) {
        this.editor.txt.html(this.desc);
      }
    }
  },
  beforeDestroy() {
    // 调用销毁 API 对当前编辑器实例进行销毁
    this.editor.destroy();
    this.editor = null;
  },
  methods: {
    initEditor() {
      let editor = new wangEditor(`#${this.id}`);
      // 配置 onchange 回调函数，将数据同步到 vue 中
      editor.config.onchange = newHtml => {
        this.editorData = newHtml;
        this.$emit("change", this.editorData); // 将内容同步到父组件中
      };
      editor.config.zIndex = 10;
      editor.config.placeholder = this.placeholder || "请输入内容...";
      editor.config.height = this.height || 300;
      editor.config.excludeMenus = [
        "todo",
        "image",
        "video",
        "table",
        "code",
        "splitLine",
        "undo",
        "redo",
        "quote",
        "emoticon",
        "link",
        "fontName"
      ];
      editor.create();
      this.editor = editor;
      if (this.desc != this.editor.txt.html()) {
        this.editor.txt.html(this.desc);
      }
    }
  },
  created() {},
  mounted() {
    this.initEditor();
  }
};
</script>

<style lang="stylus" scoped>
.tips {
  text-align: center;
  color: grey;
}
#editor {
  >>> .w-e-text-container {
    z-index 99!important
  }
  >>> .w-e-toolbar {
    z-index 99!important
  }
}
</style>
