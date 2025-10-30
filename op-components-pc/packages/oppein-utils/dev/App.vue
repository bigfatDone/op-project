<template>
  <div>
    <div>{{ transSelectLine('3203') }}</div>
    <div>{{ transSelectLine('3203') }}</div>
    <div>{{ transSelectLine('3203') }}</div>
    <div>{{ transSelectLine('3203') }}</div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from '@vue/composition-api'
import Cookies from 'js-cookie'
import { pcInitSelfAxios, reqGetCurrentUser, transSelectLine } from '../src'

export default defineComponent({
  setup() {
    Cookies.set('Oauth2-AccessToken', 'b86c13f6d4fe5c3f9356efdc2b13d372u')
    pcInitSelfAxios({
      envMode: 'uat',
      AppCode: 'MTDS',
      SubAppCode: 'MTDSAP009'
    })
    // const getCurrent = async () => {
    //   const res = await reqGetCurrentUser({ platformType: 'MTDS' })
    //   console.log(res)
    // }
    // const asyncAxios = async () => {
    //   getCurrent()
    //   getCurrent()
    //   await getCurrent()
    //   getCurrent()
    //   getCurrent()
    // }
    // asyncAxios()

    return {
      transSelectLine
    }
  }
})
</script>
