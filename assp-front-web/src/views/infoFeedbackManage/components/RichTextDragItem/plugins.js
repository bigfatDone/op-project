import { DomEditor } from "@wangeditor/editor";
import { ACTIVE_ITEM } from "./pluginKey";

function withActiveItem(editor) {
  // JS 语法
  const { isInline, isVoid } = editor;
  const newEditor = editor;

  newEditor.isInline = elem => {
    const type = DomEditor.getNodeType(elem);
    if (type === ACTIVE_ITEM) return true;
    return isInline(elem);
  };

  newEditor.isVoid = elem => {
    const type = DomEditor.getNodeType(elem);
    if (type === ACTIVE_ITEM) return true;
    return isVoid(elem);
  };

  return newEditor; // 返回 newEditor ，重要！！！
}

export { withActiveItem };
