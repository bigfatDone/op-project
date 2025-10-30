import Vue from "vue";
import Control from "./control.vue";

import { ACTIVE_ITEM } from "./pluginKey";
// TODO: 这里增加编辑器内子菜单，完成富文本内替换功能
class AvtiveItemMenu {
  constructor() {
    this.title = "动态字段";
    // this.iconSvg = '<svg >...</svg>'
    this.tag = "button";
    this.$ele = document.createElement("div");
    this.$ele.id = "editorActiveItem";
    // 在父dom节点创建dom节点
    document.getElementById("editorModal").appendChild(this.$ele);
    this.$root = new Vue({
      el: "#editorActiveItem",
      render: h => {
        return h(Control, { ref: "activeItemControl" });
      }
    });
  }

  // 点击菜单时触发的函数
  exec(editor, value) {
    if (this.ifInit) {
      return;
    }
    this.ifInit = true;
  }

  // 获取菜单执行时的 value ，用不到则返回空 字符串或 false
  getValue(editor) {
    this.$root.$refs.activeItemControl._setupState.init(editor, this);
    return false;
  }

  // 菜单是否需要激活（如选中加粗文本，“加粗”菜单会激活），用不到则返回 false
  isActive(editor) {
    return false;
  }

  // 菜单是否需要禁用（如选中 H1 ，“引用”菜单被禁用），用不到则返回 false
  isDisabled(editor) {
    return false;
  }
}

const activeItemMenuConf = {
  key: ACTIVE_ITEM,
  factory() {
    return new AvtiveItemMenu();
  }
};

export { ACTIVE_ITEM, activeItemMenuConf };
