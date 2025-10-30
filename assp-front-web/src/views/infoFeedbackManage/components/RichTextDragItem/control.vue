<template>
  <el-dialog :title="dialogTitle" :visible.sync="visiable">
  </el-dialog>
</template>

<script>
import { ref, defineComponent } from "vue-demi";
import { useActiveItem } from "../ActiveItemList/useActiveItem";

export default defineComponent({
  name: "control",
  components: {
  },
  setup(props) {
    const visiable = ref(false);
    const dialogTitle = ref("");
    const editorInst = ref({});
    const init = (editor, { title }) => {
      dialogTitle.value = title;
      visiable.value = true;
      editorInst.value = editor;
    };
    const { insertItem } = useActiveItem(editorInst);
    const handleInsertItem = item => {
      insertItem(item);
      visiable.value = false;
    };
    return {
      visiable,
      dialogTitle,
      editorInst,
      init,
      handleInsertItem
    };
  }
});
</script>

<style scoped></style>
