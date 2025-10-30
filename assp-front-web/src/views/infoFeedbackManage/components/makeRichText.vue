<template>
  <div class="flex w-full">
    <div style="border: 1px solid #ccc; width: 892.5px" class="flex-shrink-0">
      <Toolbar
        style="border-bottom: 1px solid #ccc"
        :editor="currentEditor"
        :defaultConfig="toolbarConfig"
        :mode="mode"
      />
      <Editor
        class="bg-blue-200"
        style="height: 500px; overflow-y: hidden"
        v-model="html"
        :defaultConfig="editorConfig"
        :mode="mode"
        @onCreated="handleCreate"
      />
    </div>
    <!-- <div class="p-4 overflow-hidden">
      <div>
        <el-button @click="handleCopy">复制</el-button>
      </div>
      <p class="break-all">{{ html }}</p>
    </div> -->
  </div>
</template>

<script>
import { ref, defineComponent, computed, reactive } from "vue-demi";

import { Editor, Toolbar } from "@wangeditor/editor-for-vue";
import "@wangeditor/editor/dist/css/style.css";

import { Message } from "element-ui";
import { useClipboard } from "@vueuse/core";
import { ACTIVE_ITEM, EVENT_TYPE } from "./RichTextDragItem/boot";
import { useActiveItem } from "./ActiveItemList/useActiveItem";

export default defineComponent({
  name: "makeRichText",
  components: {
    Editor,
    Toolbar
  },
  setup(props) {
    const currentEditor = ref(null);
    const mode = "default";
    const editorConfig = { placeholder: "请输入内容..." };
    const toolbarConfig = {
      excludeKeys: ["group-video", "emotion"]
    };
    const html = ref("");
    const currentActiveItem = reactive({
      id: ""
    });
    const textFragment = computed(() => {
      const textDom = document.createElement("template");
      textDom.innerHTML = html.value;
      return textDom;
    });
    const { insertItem, changeItem } = useActiveItem(
      currentEditor,
      textFragment
    );
    const { copy } = useClipboard({ source: html });
    const handleCreate = editor => {
      const keys = editor.getAllMenuKeys();
      console.log(keys);
      currentEditor.value = Object.seal(editor); // 一定要用 Object.seal() ，否则会报错
      const editorDom = currentEditor.value.getEditableContainer();

      currentEditor.value.on(EVENT_TYPE.ACTIVE_ITEM_CLICK, item => {
        console.log(EVENT_TYPE.ACTIVE_ITEM_CLICK, item);
        // 删除当前所有render-is-active的item

        const renderActiveItem = editorDom.querySelectorAll(
          ".render-is-active"
        );
        Array.from(renderActiveItem).forEach(dom => {
          dom.className = "";
        });

        if (currentActiveItem.id != item.id) {
          currentActiveItem.id = item.id;
          item.event.target.className = "render-is-active";
        } else {
          currentActiveItem.id = "";
        }
      });

      // currentEditor.value.onChange = e => {
      //   // return e
      // };

      currentEditor.value.setHtml(html.value);
    };
    const handleCopy = () => {
      copy(html.value);
      Message.success("复制成功");
    };

    const init = str => {
      html.value = str;
    };

    const handleChangeItem = (name, key) => {
      const str = changeItem({ id: currentActiveItem.id, name, key });
      if (str) {
        html.value = str;
      } else {
        insertItem({ name, key });
      }
      currentActiveItem.id = "";
    };

    return {
      currentEditor,
      currentActiveItem,
      mode,
      editorConfig,
      toolbarConfig,
      html,
      textFragment,
      handleCreate,
      handleCopy,
      insertItem,
      init,
      handleChangeItem
    };
  }
});
</script>

<style>
.render-is-active {
  background-color: var(--primary-color) !important;
  color: white;
}
</style>
