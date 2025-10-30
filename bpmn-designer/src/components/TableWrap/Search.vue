<template>
  <div>
    <el-row>
      <el-col :span="advance ? 22 : 24">
        <el-row :gutter="10">
          <slot name="simple"></slot>
          <slot name="topControl"></slot>
        </el-row>
      </el-col>
      <el-col :span="2" v-if="advance" class="text-right">
        <el-button type="text" @click="showAdvance = !showAdvance">{{
          showAdvance ? '收起高级搜索' : '展开高级搜索'
        }}</el-button>
      </el-col>
    </el-row>
    <TransitionWrap v-model="showAdvance" v-if="advance">
      <slot name="advance">
        <!-- TODO: 这里默认内嵌动态表单 -->
      </slot>
    </TransitionWrap>
    <el-row :gutter="10" class="text-right mb-2 pr-1">
      <slot name="control"></slot>
    </el-row>
  </div>
</template>
<script>
/**
 * TODO:
 * 1、增加常用搜索记录缓存
 * 2、对接动态表单
 */
import TransitionWrap from '@/components/TransitionWrap';

export default {
  components: {
    TransitionWrap,
  },
  props: {},
  data() {
    return {
      showAdvance: false,
      advance: false,
    };
  },
  watch: {
    showAdvance(val) {
      this.$emit('advance', val);
      this.updateSibingTable();
    },
  },
  methods: {
    updateSibingTable() {
      const $opTable = this.$parent.$children.find(
        (vnode) => vnode.$vnode.tag.indexOf('OpTable') > -1,
      );
      if ($opTable) {
        // 这里要hack一下op-table重新计算高度
        $opTable.$forceUpdate();
      }
    },
  },
  mounted() {
    this.$nextTick(() => {
      if (this.$slots.advance && this.$slots.advance.length > 0) {
        this.advance = true;
      }
    });
  },
};
</script>
