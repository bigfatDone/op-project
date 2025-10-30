<template>
  <div class="widget-form-item" @click.capture="handleSelectWidget">
    <div class="drag-widget" title="拖拽" v-if="hasHandle">
      <i class="icon-drag"></i>
    </div>
    <div
      :class="
        'task_item_warp' +
          (this.hasChoData == element ? ' task_item_warp_cho' : '')
      "
      @click="editTask"
    >
      <div style="width: 20%">{{ element.name }}</div>
      <div style="width: 15%">{{ element.estimatedDurationDays }}</div>
      <div style="width: 15%">{{ element.UrgeAdvanceDays }}</div>
      <div style="width: 15%" v-if="isEditMain">
        {{ element.completedDays ? "T + " + element.completedDays : "" }}
      </div>
      <div style="width: 20%">
        <div
          style="display: block;"
          v-for="(item, index) in element.projectTaskProcessBiz"
          :key="'process' + index"
        >
          {{ item.type ? bizType[item.type] + "--" + item.name : "--" }}
        </div>
      </div>
      <div style="width: 15%">
        <el-button
          size="medium"
          icon="el-icon-edit-outline"
          type="text"
        ></el-button>
        <el-button
          size="medium"
          icon="el-icon-delete"
          type="text"
          @click.stop="deleTask"
        ></el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: [
    "element",
    "select",
    "index",
    "data",
    "hasHandle",
    "pIndex",
    "handleData",
    "isEditMain",
    "hasChoData"
  ],
  data() {
    return {
      selectWidget: this.select,
      bizType: {
        DJFLOW: "按点将流程",
        ROLE: "按角色",
        POST: "按岗位",
        USER: "按工号",
        SET: "按配置"
      }
    };
  },
  mounted() {},
  methods: {
    handleSelectWidget() {
      this.selectWidget = this.element;
    },
    editTask() {
      this.handleData(1, this.element, this.pIndex, this.index);
    },
    deleTask() {
      this.$confirm("是否要删除任务“" + this.element.name + "”？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.handleData(0, this.element, this.pIndex, this.index);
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

.drag-widget {
  display: none;
}
.widget-form-item:hover > .drag-widget {
  display: block;
}
div.widget-view {
  padding: 10px 0;
  position: relative;
}

.widget-view.active {
  outline: 1px solid $--color-primary;
  background: #fefefe;
}
.label-font-weight {
  font-weight: bold;
}
.iframe-empty__div {
  text-align: center;
  font-weight: bold;
  font-size: 24px;
  color: #ccc;
}
.fieldPath {
  color: gray;
  font-size: 12px;
  transform: scale(0.8);
  display: inline-block;
  position: relative;
  z-index: 99;
  cursor: pointer;
}
.task_item_warp {
  padding: 10px 0;
  border-bottom: 1px solid #ccc;
  // background-color: rgba(255, 153, 0, 0.345);
  div {
    display: inline-block;
    text-align: center;
  }
}
.task_item_warp:hover {
  background-color: rgba(235, 238, 245, 0.7);
}
.task_item_warp_cho {
  background-color: rgba(255, 153, 0, 0.1);
  color: #f90;
}
</style>
