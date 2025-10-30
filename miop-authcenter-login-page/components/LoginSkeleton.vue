<template>
  <el-skeleton animated>
    <template #template>
      <div class="flex gap-x-2 mb-[30px] pt-[15px]">
        <el-skeleton-item class="h-full" variant="rect" />
        <el-skeleton-item variant="rect" />
        <el-skeleton-item variant="rect" />
      </div>
      <el-skeleton-item variant="rect" />
      <el-skeleton-item variant="rect" />
      <el-skeleton-item variant="rect" />
      <div class="flex gap-x-[60px] mb-[10px] mt-[50px]">
        <el-skeleton-item class="h-full" variant="rect" />
        <el-skeleton-item variant="rect" style="width: 40%;" />
      </div>
      <div class="flex gap-x-[60px] mb-[10px] mt-[30px]">
        <el-skeleton-item variant="text" style="width: 50%;height: 20px" />
        <el-skeleton-item variant="text" style="width: 50%;height: 20px" />
      </div>
    </template>
  </el-skeleton>
</template>

<script setup>
import { ElSkeleton, ElSkeletonItem } from "element-plus";
</script>

<style scoped>

</style>
