<template>
  <div class="flow-container-with-sidebar">
    <div class="main-content-area">
      <div class="header">
        <slot name="header">
          <el-row :gutter="20">
            <el-col :span="24" :md="24" :sm="24" :xs="24">
              <div class="header-main-title">{{ title }}</div>
              <div v-if="nodeName" class="header-sub-title">当前节点：{{ nodeName }}</div>
            </el-col>
          </el-row>
        </slot>
      </div>
      <div class="content">
        <el-tabs v-model="activeTab" class="flow-tabs" ref="flowTabs">
          <el-tab-pane label="表单信息" name="form" :lazy="true">
            <div class="tab-content">
              <slot name="form-content"></slot>
            </div>
          </el-tab-pane>
          <el-tab-pane label="流程图" name="diagram" :lazy="true">
            <div class="tab-content">
              <slot name="form-diagram"></slot>
            </div>
          </el-tab-pane>
          <slot name="tab-pane-extra"></slot>
        </el-tabs>
      </div>
      <div class="footer">
        <slot name="footer"></slot>
      </div>
    </div>

    <div class="right-collapsible-panel" :class="{ 'is-collapsed': isSidebarCollapsed }" v-if="showSidebar">
      <button @click="toggleSidebar" class="panel-toggle-button">
        <span v-if="isSidebarCollapsed">&laquo;</span>
        <span v-else>&raquo;</span>
      </button>
      <div class="panel-content-wrapper">
        <slot name="right-panel-content">
          <p style="padding: 10px; color: #777">Right Panel Content</p>
        </slot>
      </div>
    </div>
  </div>
</template>

<script>
// Assuming Element Plus (or Element UI for Vue 2) is installed and
// el-tabs, el-tab-pane are globally registered or imported appropriately for Vue 2.

export default {
  name: 'FlowContainer',
  props: {
    title: {
      type: String,
      default: '',
    },
    nodeName: {
      type: String,
      default: '',
    },
    initialSidebarCollapsed: {
      type: Boolean,
      default: false,
    },
    showSidebar: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      activeTab: 'form',
      isSidebarCollapsed: this.initialSidebarCollapsed,
      scrollPositions: {}, // 用于存储每个tab的滚动位置
    }
  },
  watch: {
    initialSidebarCollapsed(newVal) {
      this.isSidebarCollapsed = newVal
    },
    activeTab(newTabName, oldTabName) {
      const scrollableView = this.$refs.flowTabs?.$el?.querySelector('.el-tabs__content')
      if (!scrollableView) return

      // 保存旧Tab的滚动位置
      if (oldTabName) {
        this.scrollPositions[oldTabName] = scrollableView.scrollTop
      }

      // 恢复新Tab的滚动位置
      this.$nextTick(() => {
        scrollableView.scrollTop = this.scrollPositions[newTabName] || 0
      })
    },
  },
  methods: {
    toggleSidebar() {
      this.isSidebarCollapsed = !this.isSidebarCollapsed
    },
  },
}
</script>

<style scoped lang="scss">
.flow-container-with-sidebar {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.main-content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  min-width: 0;
}

.header {
  min-height: 28px;
  box-sizing: border-box;
  flex-shrink: 0;
  padding: 10px 10px 0px 10px;
}

.header-main-title {
  font-size: 16px;
  font-weight: bold;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
}

.header-sub-title {
  font-size: 14px;
}

.header-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.flow-tabs {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.tab-content {
  padding: 8px 6px;
}

.footer {
  min-height: 30px;
  box-sizing: border-box;
  flex-shrink: 0;
  padding: 6px;
}

.right-collapsible-panel {
  display: flex;
  width: 280px;
  height: 100%;
  transition: width 0.3s ease-in-out;
  background-color: #f8f9fa;
  border-left: 1px solid #dee2e6;
  flex-shrink: 0;
}

.right-collapsible-panel.is-collapsed {
  width: 30px;
}

.panel-toggle-button {
  width: 30px;
  height: 100%;
  background-color: #e9ecef;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #495057;
  flex-shrink: 0;
  padding: 0;
  outline: none;
}
.panel-toggle-button:hover {
  background-color: #ced4da;
}

.panel-content-wrapper {
  flex-grow: 1;
  overflow: auto;
  height: 100%;
}

.right-collapsible-panel.is-collapsed .panel-content-wrapper {
  display: none;
}
</style>

<style lang="scss">
.flow-tabs {
  .el-tabs__content {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
}
</style>
