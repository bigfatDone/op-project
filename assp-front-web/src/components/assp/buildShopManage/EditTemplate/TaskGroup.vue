<template>
  <div class="widget-form-item" @click.capture="handleSelectWidget(index)">
    <div class="drag-widget" title="拖拽">
      <i class="icon-drag"></i>
    </div>
    <div class="widget-col">
      <draggable
        v-model="element.labels"
        :no-transition-on-drag="true"
        v-bind="{
          group: 'form',
          ghostClass: 'ghost',
          animation: 200,
          handle: '.drag-widget'
        }"
        @end="handleMoveEnd"
        @add="handleWidgetColAdd($event, element)"
      >
        <transition-group name="fade" tag="div" class="widget-col-list">
          <item
            v-for="(el, i) in element.labels"
            :key="el.key"
            :element="el"
            :select.sync="selectWidget"
            :index="i"
            :pIndex="index"
            :data="data"
            :hasHandle="element.labels.length > 1"
            :handleData="handleData"
            :isEditMain="isEditMain"
            :hasChoData="hasChoData"
          />
        </transition-group>
      </draggable>
    </div>
  </div>
</template>
<script>
import Draggable from "vuedraggable";
import Item from "./TaskItem.vue";
export default {
  components: { Draggable, Item },
  props: [
    "element",
    "select",
    "index",
    "data",
    "handleData",
    "isEditMain",
    "hasChoData"
  ],
  data() {
    return {
      selectWidget: this.select
    };
  },
  methods: {
    handleSelectWidget(index) {
      this.selectWidget = this.element;
    },
    handleMoveEnd({ newIndex, oldIndex }) {
      this.$nextTick(() => {
        this.$emit("end", { newIndex, oldIndex });
      });
      console.log("index", newIndex, oldIndex);
    },
    handleWidgetColAdd($event, element) {
      // console.log(element);
    }
  },
  watch: {
    select(val) {
      this.selectWidget = val;
    },
    selectWidget: {
      handler(val) {
        this.$emit("update:select", val);
      },
      deep: true
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/form-editor.scss";
.drag-widget {
  display: none;
}
.widget-form-item:hover > .drag-widget {
  display: block;
}
.widget-col {
  padding-bottom: 0;
  padding: 5px 0;
}

.widget-col.active {
  outline: 1px solid #e6a23c;
}

.el-col {
  min-height: 50px;
}

.widget-col-list {
  min-height: 50px;
  border: 1px solid #aaa;
}

div.widget-view-action {
  border-color: #e6a23c;
  border-radius: 15px;
}

div.widget-view-action i.icon-trash {
  margin: 0 10px;
}

div.drag-widget {
  border-color: #e6a23c;
}

div.drag-widget i.icon-drag {
  color: #e6a23c;
}
</style>
