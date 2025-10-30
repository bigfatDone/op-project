<script setup lang="ts">
import { ref } from 'vue'
import { useUcPermission, useUserInfo } from '@oppein-component-plus/hooks'

const btnPath = ref('')
const appcodePath = ref(null)
const menuPath = ref('')
const paramsPath = ref(null)
const { hasPermission, validMenuPermission } = useUcPermission('ASSP')
const { userInfo } = useUserInfo('ASSP')
</script>

<template>
  <div style="display: flex;">
    <div style="width: 50%">
      <el-input v-model="btnPath" style="width: 80%">
        <template #prepend>
          权限标识
        </template>
      </el-input>
      <el-input v-model="appcodePath" style="width: 80%;margin-top: 10px;">
        <template #prepend>
          appcode系统唯一标识
        </template>
      </el-input>
      <div style="padding: 15px">
        <span>是否有按钮权限：</span>
        <span>{{ hasPermission(btnPath) }}</span>
      </div>
    </div>
    <div style="width: 50%">
      <el-input v-model="menuPath" style="width: 80%">
        <template #prepend>
          链接地址
        </template>
      </el-input>
      <el-input v-model="paramsPath" style="width: 80%;margin-top: 10px;">
        <template #prepend>
          链接参数
        </template>
      </el-input>
      <div style="padding: 15px">
        <span>是否有菜单权限：</span>
        <span>{{ validMenuPermission(menuPath) }}</span>
      </div>
    </div>
  </div>
  <div>
    <!-- <div>用户信息：</div> -->
    <!-- <pre>{{ userInfo }}</pre> -->
  </div>
</template>
