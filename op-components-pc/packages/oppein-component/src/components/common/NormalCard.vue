<template>
  <div class="card">
    <el-card v-if="head" class="card__head op_card_head" shadow="never">
      <slot name="head"></slot>
    </el-card>
    <el-card v-if="content" shadow="never" class="card__content">
      <slot name="content"></slot>
    </el-card>
    <el-card v-if="foot" shadow="never" class="card__foot">
      <slot name="foot"></slot>
    </el-card>
  </div>
</template>
<script>
export default {
  computed: {
    head() {
      return !!this.$slots.head
    },
    content() {
      return !!this.$slots.content
    },
    foot() {
      return !!this.$slots.foot
    }
  }
}
</script>

<style lang="postcss">
.card {
  &__head {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    .el-card__body {
      width: 100%;
      padding: 10px 20px;
    }
  }

  &__content {
    .el-card__body {
      padding: 20px;
    }
  }

  &__foot {
    .el-card__body {
      padding: 10px 20px;
    }
  }

  .el-card {
    margin-bottom: 10px;
  }
}

.op_card_head {
  .el-form-item--mini.el-form-item {
    margin-bottom: 5px !important;
    margin-top: 5px !important;
  }
}
</style>
