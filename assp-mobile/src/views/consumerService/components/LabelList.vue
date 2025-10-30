<script>
import { Dialog, Field } from "vant";
import Vue from "vue";

Vue.use(Dialog);
Vue.use(Field);
export default {
  name: "LabelList",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      serviceTagList: [
        "商场服务",
        "安装问题",
        "沟通协调不到位",
        "服务态度差",
        "商场未及时跟进",
        "处理周期过长",
        "售后问题"
      ],
      allList: [],
      tagName: "",
      show: false
    };
  },
  mounted() {
    // init all
    const l = [...this.serviceTagList];
    if (this.value) {
      l.push(...this.value.split("|"));
    }
    const _list = new Set(l);
    this.allList = Array.from(_list);
  },
  computed: {
    tagList: {
      get: function() {
        if (!this.value) {
          return [];
        }
        const _list = new Set([...this.value.split("|")]);
        return Array.from(_list);
      },
      set: function(val) {
        console.log(val);
        this.$emit("update", val);
      }
    }
  },
  methods: {
    setTag(tag) {
      const _tagList = JSON.parse(JSON.stringify(this.tagList));
      if (this.tagList.includes(tag)) {
        const index = _tagList.indexOf(tag);
        _tagList.splice(index, 1);
        this.tagList = _tagList.join("|");
      } else {
        console.log("add", _tagList);
        _tagList.push(tag);
        this.tagList = _tagList.join("|");
      }
    }
  }
};
</script>

<template>
  <div style="display: flex;justify-content: flex-start;flex-wrap: wrap;">
    <el-tag
      v-for="(tag, i) in allList"
      :key="i"
      :type="tagList.includes(tag) ? '' : 'info'"
      style="margin-right: 10px;margin-bottom: 10px;"
      @click="setTag(tag, i)"
      >{{ tag }}</el-tag
    >
    <el-button
      style="height: 25px;"
      size="mini"
      type="primary"
      @click="show = true"
      >添加</el-button
    >
    <van-dialog
      v-model="show"
      title="添加标签"
      @confirm="allList.push(tagName)"
      @cancel="show = false"
      show-cancel-button
    >
      <div style="padding: 15px;">
        <van-field
          v-model="tagName"
          border
          style="border: solid 1px #ededed;border-radius: 6px;padding: 10px 5px;"
        ></van-field>
      </div>
    </van-dialog>
  </div>
</template>

<style scoped></style>
