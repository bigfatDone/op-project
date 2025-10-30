import req from "@/request";

export default {
  data() {
    return {
      taskCategories: [],
      TYPE_ID_: ""
    };
  },
  mounted() {
    // 获取任务分类列表
    this.taskCategoryList();
  },
  methods: {
    async taskCategoryList() {
      const resp = await req
        .get("${bpmRunTime}/runtime/task/v1/taskCategoryList ")
        .then(response => response.data)
        .catch(e => e.data);
      if (resp && resp.data) {
        this.taskCategories = resp.data || [];
      }
    },
    setSearchParamsCatchByKey(value, key) {
      if (!this.$root.$data[`${this.$route.name}_searchParams`]) {
        this.$root.$data[`${this.$route.name}_searchParams`] = {};
      }
      this.$root.$data[`${this.$route.name}_searchParams`][key] = value;
    }
  }
};
