<template>
  <div :style="style" class="dragItem" ref="dragItem">
    <div class="handleBox" @click.stop.prevent="handleParamsName">
      <i class="remove el-icon-error" @click.stop.prevent="remove"></i>
      <div
        ref="handle"
        class="handleItem"
        :style="{
          height: `${size.height - 14}px`
        }"
      ></div>
      <textarea
        ref="content"
        class="textareaBox"
        :class="{ activeTextArea: poiItem.isCurrent }"
        :style="{
          width: `${
            dragType === 'signTime' ? poiItem.signTime.width : poiItem.width
          }px`,
          height: `${
            dragType === 'signTime' ? poiItem.signTime.height : poiItem.height
          }px`,
          lineHeight: `${
            dragType === 'signTime' ? poiItem.signTime.height : poiItem.height
          }px`
        }"
        disabled
        :placeHolder="dragType.includes('sign') ? '请配置签章' : '请选择参数'"
        v-text="getText()"
      ></textarea>
    </div>
  </div>
</template>

<script>
import { useDraggable, useElementSize, useScroll } from "@vueuse/core";
import {
  defineComponent,
  ref,
  reactive,
  computed,
  unref,
  nextTick,
  toRefs,
  onMounted
} from "vue-demi";
import { useElementBounding } from "@vueuse/core";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

export default defineComponent({
  name: "dragItem",
  props: {
    poiItem: {
      type: Object,
      default: () => {}
    },
    parentNode: {
      type: HTMLDivElement,
      default: null
    },
    // scrolly需要从外面传进来，因为useScroll需要再定义了el后，再滚动才会有值
    scrollY: {
      type: Number,
      default: 0
    },
    dragType: {
      type: String,
      default: "params"
    }
  },
  setup(props, { emit }) {
    const { $refs } = proxyGetCurrentInstance();
    const dragItem = ref(null);
    const handle = ref(null);
    const content = ref(null);
    const { width, height } = useElementBounding(content);

    const boundingBox = useElementBounding(props.parentNode);
    const domx =
      props.dragType === "signTime"
        ? props.poiItem.signTime.domx
        : props.poiItem.domx;
    const domy =
      props.dragType === "signTime"
        ? props.poiItem.signTime.domy
        : props.poiItem.domy;

    useDraggable(dragItem, {
      handle,
      initialValue: {
        x: domx,
        y: domy
      },
      stopPropagation: true,
      preventDefault: true,
      onMove({ x, y }) {
        adjustedLeft.value = x - unref(boundingBox.left.value);
        adjustedTop.value = y - unref(boundingBox.top.value) + props.scrollY;
      },
      onEnd({ x, y }, event) {
        // console.log("onEnd", x, y);
        // 点击时，xy坐标会出错
        // TODO: 这里有个场景，如何监听resize事件
        emit("update-poi", { x, y, height: size.height });
      }
    });
    const { poiItem } = toRefs(props);
    const adjustedLeft = ref(0);
    const adjustedTop = ref(0);

    nextTick(() => {
      adjustedLeft.value = domx;
      adjustedTop.value = domy;
    });

    const style = computed(() => {
      return {
        left: `${adjustedLeft.value}px`,
        top: `${adjustedTop.value}px`
      };
    });
    const size = reactive(
      useElementSize(
        content,
        {
          width: 120,
          height: 90
        },
        { box: "border-box" }
      )
    );
    const text = ref("");
    const handleParamsName = () => {
      emit("update-current", {
        width: width.value - 2,
        height: height.value - 2
      });
    };
    const remove = () => {
      emit("remove");
    };
    const getText = () => {
      if (props.dragType === "signTime") {
        return props.poiItem.signTime.dateFormat;
      } else if (props.dragType === "sign") {
        return props.poiItem.signMainBody;
      } else {
        return props.poiItem.paramsName;
      }
    };
    onMounted(() => {
      const MutationObserver =
        window.MutationObserver ||
        window.WebKitMutationObserver ||
        window.MozMutationObserver;
      const divBox = $refs.content;
      let height = "";
      let width = "";
      let time = null;
      const config = {
        attributes: true,
        childList: false,
        subtree: true,
        attributeFilter: ["style"],
        attributeOldValue: true
      };
      const observer = new MutationObserver((mutationsList, observer) => {
        height = getComputedStyle(divBox).getPropertyValue("height");
        width = getComputedStyle(divBox).getPropertyValue("width");
        if (!time) {
          time = setTimeout(() => {
            emit("update-current", {
              width: Number(width.slice(0, -2)),
              height: Number(height.slice(0, -2))
            });
            window.clearTimeout(time);
            time = null;
          }, 500);
        }
      });
      observer.observe(divBox, config);
    });
    return {
      dragItem,
      handle,
      content,
      adjustedLeft,
      adjustedTop,
      style,
      text,
      size,
      width,
      height,
      remove,
      handleParamsName,
      getText
    };
  }
});
</script>
<style lang="scss" scoped>
.dragItem {
  position: absolute;
  z-index: 10;
  .handleBox {
    position: relative;
    line-height: 1;
    .remove {
      position: absolute;
      color: red;
      right: -4px;
      top: -4px;
      cursor: pointer;
    }
    .handleItem {
      position: absolute;
      top: 4px;
      left: 0;
      width: 100%;
      cursor: move;
    }
    .textareaBox {
      background-color: antiquewhite;
      padding: 0;
      overflow: hidden;
      width: 100px;
      height: 20px;
      text-align: center;
      line-height: 20px;
      font-size: 12px;
      // resize: horizontal;
    }
    .activeTextArea {
      background-color: var(--primary-color);
    }
  }
}
</style>
