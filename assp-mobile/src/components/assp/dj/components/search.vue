<template>
  <div class="commonSearch">
    <van-search
      left-icon=""
      shape="round"
      show-action
      v-model="searchKeyWords"
      :placeholder="placeholder"
      @input="getModel()"
      @search="searchName()"
      clearable
    >
      <template #action>
        <van-icon class="searchIcon" name="search" @click="searchName()" />
      </template>
    </van-search>
  </div>
</template>

<script>
export default {
  name: "commonSearch",
  props: {
    keyWords: {
      type: String,
      default: "",
    },
    placeholder: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      searchKeyWords: "",
    };
  },
  watch: {
    keyWords: {
      handler() {
        this.setSearchKeyWords();
      },
      deep: true,
    },
  },
  mounted() {
    this.setSearchKeyWords();
  },
  methods: {
    setSearchKeyWords() {
      this.searchKeyWords = this.keyWords;
    },
    searchName() {
      this.$emit("getSearchData");
    },
    getModel() {
      this.$emit("getSearchModel", this.searchKeyWords);
    },
  },
};
</script>

<style scoped>
.searchIcon {
  display: flex;
  font-size: 20px;
}
.commonSearch >>> .van-search {
  background-color: #f8f8f8;
  padding: unset;
  border-radius: 999px;
}
.commonSearch >>> .van-search__content {
  border-radius: 999px;
  padding: unset;
}
.commonSearch >>> .van-field {
  background-color: #f8f8f8;
  padding-left: 10px;
  border-radius: 999px;
}
</style>
