<template>
  <div>
    <el-steps direction="vertical" :active="allData.length">
      <el-step v-for="(item, index) in allData" :key="index">
        <template slot="description">
          <div class="time">{{ item.createTime }}</div>
          <div class="title">
            <span>{{ item.user }}&nbsp;&nbsp;</span>
            <span>{{ item.action }}</span>
          </div>
          <div class="content">{{ item.content }}</div>
        </template>
      </el-step>
    </el-steps>
  </div>
</template>

<script>
import { defineComponent, computed } from "@vue/composition-api";

export default defineComponent({
  props: {
    recordData: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    const allData = computed(() => {
      let newData = props.recordData.filter(item => {
        return [4, 25].includes(item.actionCode);
      });
      return newData.reverse();
    });
    return { allData };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .el-step__main {
    padding-bottom: 20px;
  }
  .time {
    color: rgba(51, 51, 51, 0.629);
  }
  .content {
    color: rgba(51, 51, 51, 0.839);
    font-size: 13px;
  }
  .title {
    margin: 2px 0;
  }
}
</style>
