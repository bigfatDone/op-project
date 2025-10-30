<template>
  <div class="widget-panel">
    <el-form
      v-if="data"
      :size="data.config.size"
      :label-position="data.config.labelPosition"
      :label-width="data.config.labelWidth + 'px'"
    >
      <draggable
        v-model="data.list"
        v-bind="{
          group: 'form',
          ghostClass: 'ghost',
          animation: 200,
          handle: '.drag-widget'
        }"
        @end="handleMoveEnd"
        @add="handleWidgetAdd"
        @input="handleChange($event)"
      >
        <transition-group name="fade" tag="div" class="widget-form-list">
          <template v-for="(element, index) in data.list.filter(d => d.key)">
            <template v-if="element.ctrlType == 'grid'">
              <widget-grid-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'flex'">
              <widget-flex-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'tab'">
              <widget-table-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'page'">
              <widget-pagination-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'pageSteps'">
              <widget-page-steps-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'pageButton'">
              <widget-page-button-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'accordion'">
              <widget-collapse-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'subtable'">
              <widget-subtable-layout
                :key="element.key"
                :data="data"
                :select.sync="selectWidget"
                :index="index"
                :element.sync="element"
              />
            </template>
            <template v-else-if="element.ctrlType == 'subDiv'">
              <widget-subdiv-layout
                :key="element.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element.sync="element"
                :top-data="data"
              />
            </template>
            <template v-else-if="element.ctrlType == 'dataView'">
              <widget-data-view-layout
                :key="element.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element="element"
                :top-data="data"
              />
            </template>
            <template v-else-if="element.ctrlType == 'hottable'">
              <widget-hottable-layout
                :key="element.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element.sync="element"
                :top-data="data"
              />
            </template>
            <template v-else-if="element.ctrlType == 'table'">
              <widget-main-table-layout
                :key="element.key"
                :data.sync="data"
                :select.sync="selectWidget"
                :selectWidgetList.sync="selectWidgetList"
                :index="index"
                :element="element"
                :top-data="data"
              />
            </template>
            <template v-else>
              <widget-form-item
                :key="element.key"
                :element="element"
                :select.sync="selectWidget"
                :index="index"
                :data="data"
                :entityField="data.entityField"
              ></widget-form-item>
            </template>
          </template>
        </transition-group>
      </draggable>
    </el-form>
  </div>
</template>

<script>
import Draggable from "vuedraggable";
import WidgetFormItem from "@/components/form/WidgetFormItem.vue";
import WidgetGridLayout from "@/components/form/WidgetGridLayout.vue";
import WidgetTableLayout from "@/components/form/WidgetTableLayout.vue";
import WidgetPaginationLayout from "@/components/form/WidgetPaginationLayout.vue";
import WidgetCollapseLayout from "@/components/form/WidgetCollapseLayout.vue";
import WidgetSubtableLayout from "@/components/form/WidgetSubtableLayout.vue";
import WidgetSubdivLayout from "@/components/form/WidgetSubDivLayout.vue";
import WidgetMainTableLayout from "@/components/form/WidgetMainTableLayout.vue";
import WidgetFlexLayout from "./WidgetFlexLayout.vue";
import WidgetPageStepsLayout from "@/components/form/WidgetPageStepsLayout.vue";
import WidgetPageButtonLayout from "@/components/form/WidgetPageButtonLayout.vue";

export default {
  name: "widget-panel",
  components: {
    Draggable,
    WidgetGridLayout,
    WidgetTableLayout,
    WidgetPaginationLayout,
    WidgetCollapseLayout,
    WidgetSubtableLayout,
    WidgetSubdivLayout,
    WidgetMainTableLayout,
    WidgetFormItem,
    WidgetPageStepsLayout,
    WidgetPageButtonLayout,
    WidgetFlexLayout
  },
  props: ["data", "select", "selectWidgetList"],
  data() {
    return {
      selectWidget: this.select
    };
  },
  mounted() {
    document.body.ondrop = function(event) {
      let isFirefox = navigator.userAgent.toLowerCase().indexOf("firefox") > -1;
      if (isFirefox) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
  },
  methods: {
    handleMoveEnd({ newIndex, oldIndex }) {
      console.log("index", newIndex, oldIndex);
    },
    handleSelectWidget(index) {
      console.log(index, "#####");
      this.selectWidget = this.data.list[index];
    },
    handleWidgetAdd(evt) {
      const newIndex = evt.newIndex;
      const to = evt.to;
      console.log(to);
      this.selectWidget = this.data.list[newIndex];
      //如果启用了分页布局,就不能在开头与结尾添加东西了
      if (this.data.pageSize && this.data.pageSize >= 2) {
        if (evt.newIndex == 0) {
          let dataEn = this.data.list[0];
          this.data.list.splice(0, 1);
          this.data.list.splice(1, 0, dataEn);
        } else if (evt.newIndex == this.data.list.length - 1) {
          let dataEn = this.data.list[evt.newIndex];
          this.data.list.splice(evt.newIndex, 1);
          this.data.list.splice(this.data.list.length - 1, 0, dataEn);
        }
      }
      console.log("add", evt);
      console.log("end", evt);
      //如果是分页布局.第一次拖入,会额外添加一个步骤条的头,与一个页尾
      if (this.selectWidget.ctrlType == "page") {
        if (
          this.data.pageSize &&
          (this.data.pageSize == 2 || this.data.pageSize > 2)
        ) {
          this.data.pageSize += 1;
          this.data.list[0].pageSize = this.data.pageSize;
          this.data.list[0].pageStepsArr.push({
            name: "分页" + (this.data.list[0].pageStepsArr.length + 1)
          });
        } else {
          this.data.pageSize = 2;
          let pageSteps = {
            ctrlType: "pageSteps",
            desc: "分页步骤条",
            key: "1581473408000_37810",
            isShow: true,
            isLayout: true,
            columns: [
              {
                list: []
              }
            ],
            pageSize: 2,
            pageStepsArr: [{ name: "分页1" }, { name: "分页2" }]
          };

          this.data.list.splice(0, 0, pageSteps);
          let pageButton = {
            ctrlType: "pageButton",
            desc: "分页步骤按钮",
            key: "1581473408000_37811",
            isLayout: true,
            columns: [
              {
                list: []
              }
            ],
            nextButton: {
              name: "下一步",
              icon: "",
              color: "#409eff",
              preScript: "",
              rearScript: ""
            },
            backButton: {
              name: "上一步",
              icon: "",
              color: "#67C23A",
              preScript: "",
              rearScript: ""
            }
          };
          this.data.list.push(pageButton);
        }
      }
    },
    handleChange(arr) {
      this.data.list.remove(this.data.list.length - 1);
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
<style scoped>
.widget-panel {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.widget-form-list {
  padding: 10px;
  background: #fff;
  border: 1px solid #dfdfdf;
  min-height: 600px;
  margin: 10px;
}

.form-empty {
  position: absolute;
  text-align: center;
  width: 300px;
  font-size: 20px;
  top: 200px;
  left: 50%;
  margin-left: -150px;
  color: #ccc;
}
</style>
