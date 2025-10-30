<template>
  <LoginLoading></LoginLoading>
</template>

<script setup lang="ts">
import LoginLoading from '@/components/common/LoginLoading.vue'
import { useRoute } from 'vue-router'
import { linkWithToken } from '@/utils/url'
import { APP_CODE, SUB_APP_CODE } from '@/constant/system'

const route = useRoute()

import { useFeishuOauth } from '@oppein-component-plus/hooks'
const { getTokenFromFeishuByRequestAccess } = useFeishuOauth(
  'cli_a779382ef268101c',
  'FNEGDK6OVRE',
  APP_CODE,
  SUB_APP_CODE
)
// const url1 = 'https%3A%2F%2Fasspuat.oppein.com%3Ffffff%3Dxxxx%26sdfasdf%3D31d2a'
// const urlWithToken = linkWithToken(decodeURIComponent(url1), true, 'token', '123')
// console.log(urlWithToken)
getTokenFromFeishuByRequestAccess()
  .then(token => {
    const redirectUrl = route.query.redirectUrl as string
    const tokenKey = route.query.tokenKey as string
    if (redirectUrl && token) {
      const _url = decodeURIComponent(redirectUrl)
      const urlWithToken = linkWithToken(_url, true, tokenKey, token)
      window.location.href = urlWithToken
    } else {
      console.log('redirectUrl is empty')
    }
  })
  .catch(err => {
    console.log(err)
  })
</script>
