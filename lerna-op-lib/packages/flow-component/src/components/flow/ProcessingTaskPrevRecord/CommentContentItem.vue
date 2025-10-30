<template>
  <div class="comment-content-item" v-if="value">
    <div class="comment-content-item__label">{{ label }}：</div>
    <div class="comment-content-item__value">
      {{ value }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'CommentContent',
  props: {
    label: String,
    value: String,
  },
}
</script>

<style lang="scss" scoped>
.comment-content-item {
  display: flex;
  line-height: 38px;
  min-height: 38px;
  border-bottom: solid 1px #ededed;
  &__label {
    color: #555555;
    font-weight: 400;
    width: 80px;
  }
  &__value {
    color: #333333;
    font-weight: 500;
    text-shadow: #333333;
  }
}

@media screen and (max-width: 1024px) {
  .comment-content-item {
    line-height: 20px;
    &__label {
      color: #555555;
      font-weight: 400;
      line-height: 38px;
    }
    &__value {
      text-align: right;
      width: calc(100% - 80px);
      word-break: break-all;
      word-wrap: break-word;
      white-space: normal;
      display: flex;
      justify-items: flex-end;
      justify-content: flex-end;
      align-items: center;
    }
  }
}
</style>
