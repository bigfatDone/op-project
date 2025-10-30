<template>
  <div>
    <div class="absolute z-10 mt-14 ml-4 text-sm">{{ title }}</div>
    <el-tabs type="border-card">
      <el-tab-pane label="分组" :lazy="true">
        <ModelList :projectId="id"></ModelList>
      </el-tab-pane>
      <el-tab-pane label="页面" :lazy="true">
        <PageList :projectId="id"></PageList>
      </el-tab-pane>
      <el-tab-pane label="元素" :lazy="true">
        <ElementList :projectId="id"></ElementList>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import ModelList from '@/views/event-tracking-center/components/ModelList'
import ElementList from '@/views/event-tracking-center/components/ElementList'
import PageList from '@/views/event-tracking-center/components/PageList'
export default {
  props: ['id'],
  components: {
    ModelList,
    ElementList,
    PageList,
  },
  data() {
    return {
      title: this.$route.query.name,
    }
  },
  setup(props) {},
}
</script>
