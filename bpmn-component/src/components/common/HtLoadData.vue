<template>
  <div style="display:none" v-loading.fullscreen.lock="fullscreenLoading">
    加载数据...
  </div>
</template>

<script>
export default {
  name: 'ht-load-data',
  props: {
    url: {
      type: String,
      default: ''
    },
    requestMethod: {
      type: String,
      default: 'GET'
    },
    context: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      fullscreenLoading: false
    };
  },
  watch: {
    url: {
      handler: function(newVal, oldValue) {
        if (newVal && newVal != oldValue) {
          this.getData();
        }
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    async getData() {
      this.fullscreenLoading = true;

      let response = await this.__request(this.requestMethod, this.url).finally(() => {
        this.fullscreenLoading = false;
      });
      this.$emit('update:url', '');
      this.$emit('after-load-data', response.data);
    },
    async loadData(url) {
      this.fullscreenLoading = true;
      let response = await this.__request(this.requestMethod, this.url).finally(() => {
        this.fullscreenLoading = false;
      });
      return response.data;
    }
  }
};
</script>
