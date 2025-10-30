<template>
  <div>
    <el-tabs type="border-card">
      <el-tab-pane label="别名管理" :lazy="true"> <AliasManage></AliasManage> </el-tab-pane>
      <el-tab-pane label="索引管理" :lazy="true"> <IndexManage></IndexManage></el-tab-pane>
      <el-tab-pane label="模板管理" :lazy="true"><TemplateManage></TemplateManage> </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import updateTagsName from '@/mixins/updateTagsName'
import AliasManage from '@/views/search-center/components/AliasManage'
import IndexManage from '@/views/search-center/components/IndexManage'
import TemplateManage from '@/views/search-center/components/TemplateManage'
export default {
  components: {
    AliasManage,
    IndexManage,
    TemplateManage,
  },
  mixins: [updateTagsName],
  props: ['id'],
  setup(props) {},
}
</script>
