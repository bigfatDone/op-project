<template>
  <LoginLoading></LoginLoading>
</template>

<script setup lang="ts">
import LoginLoading from '@/components/common/LoginLoading.vue'
import { getToken } from '@/utils/browser'
import { useRedirect } from '@/composables/useRedirect'
import { useUserStore } from '@/store/modules/user'
import { linkWithToken } from '@/utils/url'
import { useUrlCustomerQuery } from './customerQuery'

const { getRedirectUrl, getTokenKey } = useRedirect()

const { userInfo } = useUserStore()
const token = getToken()
const tokenKey = getTokenKey()

const { setQuery } = useUrlCustomerQuery()

//eq: http://localhost:8080/login?redirectUrl=http%3A%2F%2Flocalhost%3A8080%2F%23%2Fdashboard&tokenKey=oppeinToken
const redirectUrl = getRedirectUrl()

if (token && redirectUrl) {
  const _url = decodeURIComponent(redirectUrl)
  const urlWithToken = linkWithToken(_url, true, tokenKey)
  window.location.href = setQuery(urlWithToken + '&orgNo=' + userInfo?.orgNo)
}
</script>
