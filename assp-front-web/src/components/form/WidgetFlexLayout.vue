<template>
  <div class="widget-form-item" @click.capture="handleSelectWidget(index)">
    <draggable
      v-model="element.list"
      :no-transition-on-drag="true"
      v-bind="{
        group: 'form',
        ghostClass: 'ghost',
        animation: 200,
        handle: '.drag-widget'
      }"
      @start="handleMoveStart"
      @add="handleWidgetColAdd($event, element)"
    >
      <widget-form-item
        v-for="(el, i) in element.list.filter(c => c.key)"
        :key="el.key"
        :element="el"
        :select.sync="selectWidget"
        :index="i"
        :selectWidgetList.sync="selectWidgetList"
        :data.sync="element"
        :entityField="entityField"
      ></widget-form-item>
    </draggable>
  </div>
</template>
<script>
import Draggable from "vuedraggable";
import WidgetFormItem from "@/components/form/WidgetFormItem.vue";
import controlsApi from "@/api/controlsConfig.js";
import deepmerge from "deepmerge";
export default {
  name: "widget-flex-layout",
  components: { Draggable, WidgetFormItem },
  props: [
    "element",
    "select",
    "index",
    "data",
    "selectWidgetList",
    "topData",
    "entityField"
  ],
  data() {
    return {
      selectWidget: this.select
    };
  },
  methods: {
    handleMoveStart: function(evt) {
      // 新增控件时  将控件属性切断联系
      evt.item._underlying_vm_ = deepmerge({}, evt.item._underlying_vm_, {
        clone: true
      });
      const key =
        Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);
      evt.item._underlying_vm_.key = key;
    },
    handleSelectWidget(index) {
      this.selectWidget = this.data.list[index];
    },
    handleWidgetColAdd($event, element) {
      const newIndex = $event.newIndex;
      const oldIndex = $event.oldIndex;
      const item = $event.item;
      if (
        !controlsApi.handleLayoutComponents(
          this,
          element,
          element.list,
          newIndex
        )
      ) {
        return false;
      }

      // 判断是否在子表布局中
      if (element.parentNodeType) {
        this.selectWidget = element.list[newIndex];
        this.selectWidget.parentNodeType = element.parentNodeType;
        this.selectWidget.boSubEntity = element.boSubEntity;
      } else {
        this.selectWidget = element.list[newIndex];
      }
    },
    handleWidgetDelete(index) {
      if (this.data.list.length - 1 === index) {
        if (index === 0) {
          this.selectWidget = { options: { validateType: "" } };
        } else {
          this.selectWidget = this.data.list[index - 1];
        }
      } else {
        this.selectWidget = this.data.list[index + 1];
      }

      this.$nextTick(() => {
        this.data.list.splice(index, 1);
      });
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
.widget-col {
  padding-bottom: 0;
  padding: 15px 5px;
}

.widget-col.active {
  outline: 1px solid #e6a23c;
}

.el-col {
  min-height: 50px;
}

.widget-col-list {
  min-height: 50px;
  border: 1px solid #ededed;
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
