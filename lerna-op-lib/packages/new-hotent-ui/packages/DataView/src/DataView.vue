<template>
  <div class="fullWidth">
    <ht-template-preview
      :template-key="templateKey"
      single="true"
      :data-view="dataView"
    ></ht-template-preview>
  </div>
</template>
<script>
export default {
  name: 'HtDataView',
  props: {
    templateKey: {
      type: String,
      required: true,
    },
    options: {
      type: String,
      required: false,
    },
  },
  data() {
    return {
      dataView: {},
    }
  },
  mounted() {
    //数据视图
    if (this.options) {
      this.dataView = JSON.parse(this.options)
    }
  },
  created() {},
  methods: {},
}
</script>

<style scoped>
.fullWidth {
  width: 100%;
}
</style>
