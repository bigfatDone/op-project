import { ref } from "vue-demi";
import { SlateTransforms } from "@wangeditor/editor";

export function useActiveItem(editor, textDom) {
  const editorInst = ref(editor);

  function insertItem(item) {
    const _node = {
      type: "activeItem",
      name: item.name,
      key: item.key,
      id: String(new Date().valueOf()),
      children: [{ text: "" }]
    };
    editorInst.value.restoreSelection();
    // const { selection } = editorInst.value
    SlateTransforms.insertNodes(editorInst.value, _node);
  }

  function changeItem({ name, key, id }) {
    // TODO: 后续做点击后重新切换字段
    const currentItem = textDom.value.content.querySelector(
      `span[data-active-id="${id}"]`
    );
    if (!currentItem) {
      return "";
    }
    currentItem.setAttribute("data-key", key);
    currentItem.setAttribute("data-name", name);
    currentItem.innerHTML = `[=${key}]`;
    return textDom.value.innerHTML;
  }

  return {
    insertItem,
    changeItem
  };
}
