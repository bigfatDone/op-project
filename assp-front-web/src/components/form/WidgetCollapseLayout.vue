<template>
  <div class="widget-form-item flex" @click.capture="handleSelectWidget(index)">
    <h3 class="index">{{ index + 1 }}</h3>
    <!-- <div
      class="drag-widget"
      title="拖拽"
      v-if="selectWidget.key == element.key"
    >
      <i class="icon-drag"></i>
    </div> -->
    <!-- <div class="widget-view-action" v-if="selectWidget.key == element.key">
      <i
        class="icon-trash"
        title="删除"
        @click.stop="handleWidgetDelete(index)"
      ></i>
    </div> -->
    <el-collapse
      class="widget-col"
      v-if="element && element.key"
      type="flex"
      :class="{ active: selectWidget.key == element.key }"
      v-model="activeNames"
    >
      <el-collapse-item
        v-for="(col, colIndex) in element.columns"
        :key="colIndex"
        :title="col.span"
        :name="col.idKey"
      >
        <draggable
          v-model="col.list"
          :no-transition-on-drag="true"
          v-bind="{
            group: 'form',
            ghostClass: 'ghost',
            animation: 200,
            handle: '.drag-widget'
          }"
          @end="handleMoveEnd"
          @add="handleWidgetColAdd($event, element, colIndex)"
        >
          <template v-for="(el, i) in col.list.filter(c => c.key)">
            <widget-grid-layout
              v-if="el.ctrlType == 'grid'"
              :key="el.key"
              :data="col"
              :select.sync="selectWidget"
              :index="i"
              :element="el"
              :entityField="data.entityField"
            />
            <template v-else-if="el.ctrlType == 'flex'">
              <widget-flex-layout
                :key="el.key"
                :data="col"
                :select.sync="selectWidget"
                :index="i"
                :element="el"
                :entityField="data.entityField"
              />
            </template>
            <widget-subtable-layout
              v-else-if="el.ctrlType == 'subtable'"
              :key="el.key"
              :data="col"
              :select.sync="selectWidget"
              :index="i"
              :element.sync="el"
            />
            <template v-else-if="el.ctrlType == 'subDiv'">
              <widget-subdiv-layout
                :key="el.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element.sync="el"
                :top-data="data"
              />
            </template>
            <template v-else-if="el.ctrlType == 'dataView'">
              <widget-data-view-layout
                :key="el.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element="el"
                :top-data="data"
              />
            </template>
            <template v-else-if="el.ctrlType == 'hottable'">
              <widget-hottable-layout
                :key="el.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element.sync="el"
                :top-data="data"
              />
            </template>
            <template v-else-if="el.ctrlType == 'table'">
              <widget-main-table-layout
                :key="el.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element="el"
                :top-data="data"
              />
            </template>
            <widget-form-item
              v-else
              :key="el.key"
              :element="el"
              :select.sync="selectWidget"
              :index="i"
              :data.sync="col"
              :entityField="data.entityField"
            ></widget-form-item>
          </template>
        </draggable>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script>
import Draggable from "vuedraggable";
import WidgetFormItem from "@/components/form/WidgetFormItem.vue";
import WidgetGridLayout from "@/components/form/WidgetGridLayout.vue";
import WidgetSubtableLayout from "@/components/form/WidgetSubtableLayout.vue";
import WidgetSubdivLayout from "@/components/form/WidgetSubDivLayout.vue";
import WidgetDataViewLayout from "@/components/form/WidgetDataViewLayout.vue";
import WidgetHottableLayout from "@/components/form/WidgetHottableLayout.vue";
import WidgetFlexLayout from "@/components/form/WidgetFlexLayout.vue";
import WidgetMainTableLayout from "@/components/form/WidgetMainTableLayout.vue";
import controlsApi from "@/api/controlsConfig.js";

export default {
  name: "widget-collapse-layout",
  components: {
    Draggable,
    WidgetFormItem,
    WidgetGridLayout,
    WidgetSubtableLayout,
    WidgetSubdivLayout,
    WidgetDataViewLayout,
    WidgetHottableLayout,
    WidgetMainTableLayout,
    WidgetFlexLayout
  },
  props: ["element", "select", "index", "data", "selectWidgetList"],
  data() {
    return {
      selectWidget: this.select
    };
  },
  computed: {
    activeNames: {
      get: function() {
        var obj = [];
        this.element.columns.forEach(item => {
          obj.push(item.idKey);
        });
        return obj;
      },
      set: function() {}
    }
  },

  methods: {
    handleSelectWidget(index) {
      this.selectWidget = this.data.list[index];
    },
    handleMoveEnd({ newIndex, oldIndex }) {
      console.log("index", newIndex, oldIndex);
    },
    handleWidgetColAdd($event, row, colIndex) {
      const newIndex = $event.newIndex;
      const oldIndex = $event.oldIndex;
      const item = $event.item;

      // 防止布局元素的嵌套拖拽
      if (item.className.indexOf("data-grid") >= 0) {
        // 如果是列表中拖拽的元素需要还原到原来位置
        item.tagName === "DIV" &&
          this.data.list.splice(
            oldIndex,
            0,
            row.columns[colIndex].list[newIndex]
          );

        row.columns[colIndex].list.splice(newIndex, 1);

        return false;
      }
      controlsApi.handleLayoutComponents(this);
      this.selectWidget = row.columns[colIndex].list[newIndex];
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
@import "@/assets/css/form-editor.scss";

.widget-form-item.flex {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  .index {
    line-height: 50px;
  }
  .widget-col {
    width: 100%;
    flex: 1;
  }
}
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
