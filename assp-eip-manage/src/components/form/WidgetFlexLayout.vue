<template>
  <div
    class="widget-form-item flex-layout"
    @click.capture="handleSelectWidget(index)"
  >
    <div
      class="drag-widget"
      title="拖拽"
      v-if="selectWidget.key == element.key"
    >
      <i class="icon-drag"></i>
    </div>
    <div class="widget-view-action" v-if="selectWidget.key == element.key">
      <i
        class="icon-copy"
        title="复制布局"
        @click.stop="handleWidgetClone(index)"
      ></i>
      <i
        class="icon-copy"
        title="复制布局+字段"
        @click.stop="handleWidgetFieldClone(index)"
      ></i>
      <i
        class="icon-trash"
        title="删除"
        @click.stop="handleWidgetDelete(index)"
      ></i>
    </div>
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
      <transition-group
        name="fade"
        tag="div"
        class="widget-col-list"
        style="display: flex; flex-wrap: wrap; width: 100%;"
      >
        <widget-form-item
          v-for="(el, i) in element.list.filter(c => c.key)"
          :key="el.key"
          :element="el"
          :select.sync="selectWidget"
          :index="i"
          :data.sync="element"
        ></widget-form-item>
      </transition-group>
    </draggable>
  </div>
</template>
<script>
import Draggable from "vuedraggable";
import WidgetFormItem from "./WidgetFormItem.vue";
import controlsApi from "@/api/controlsConfig";
import deepmerge from "deepmerge";
export default {
  name: "widget-flex-layout",
  components: { Draggable, WidgetFormItem },
  props: ["element", "select", "index", "data", "selectWidgetList", "topData"],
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
    },
    //复制布局+字段
    handleWidgetFieldClone(index) {
      let cloneData = deepmerge({}, this.data.list[index], { clone: true });

      cloneData.key =
        Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);

      cloneData.columns.forEach(v => {
        v.list.forEach(t => {
          t.key =
            Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);
        });
      });

      this.data.list.splice(index + 1, 0, cloneData);

      this.$nextTick(() => {
        this.selectWidget = this.data.list[index + 1];
      });
    },
    //复制布局
    handleWidgetClone(index) {
      let cloneData = deepmerge({}, this.data.list[index], { clone: true });

      cloneData.key =
        Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);
      cloneData.columns.forEach(v => {
        v.list = [];
      });
      this.data.list.splice(index + 1, 0, cloneData);

      this.$nextTick(() => {
        this.selectWidget = this.data.list[index + 1];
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
@import "@/assets/css/form-editor.scss";
.flex-layout {
  padding-bottom: 1em;
}
.widget-col {
  padding-bottom: 0;
  padding: 15px 5px;
}

.widget-col.active {
  outline: 1px solid $--color-primary;
}

.el-col {
  min-height: 50px;
}

.widget-col-list {
  min-height: 50px;
  border: 1px solid #ededed;
}

div.widget-view-action {
  border-color: $--color-primary;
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
