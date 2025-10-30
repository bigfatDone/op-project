<template>
  <div class="chat-ui">
    <div class="chat-titlebar">
      <h5>小派助手</h5>
      <div class="chat-avatar">
        <img
          src="https://cdn.dribbble.com/users/37530/screenshots/2937858/drib_blink_bot.gif"
          alt=""
        />
      </div>
      <van-icon v-if="isInIframe" class="ml-3 cursor-pointer" size="18px" @click="handleShrink">
        -
      </van-icon>
      <van-icon
        v-if="isInIframe"
        name="close"
        size="18px"
        class="ml-4 cursor-pointer"
        @click="handleClose"
      ></van-icon>
    </div>
    <div class="chat-scrollview" ref="scrollView">
      <div class="chat-messagelist">
        <ChatBubble :text="[initText, '请问有什么可以帮到您？']" type="robot">
          <WantBox @click="quickMessage"></WantBox>
          <!-- <ToolBox></ToolBox> -->
        </ChatBubble>

        <ChatBubble
          v-for="chat of chatList"
          :queryId="chat.queryId"
          :text="chat.text"
          :type="chat.type"
          :richText="chat.richText"
          :waiting="chat.waiting"
          @onClickButton="handleButtonClick"
        >
          <ProductOrder :variables="chat.variables" v-if="chat.type === 'robot'"></ProductOrder>
          <WantBox
            v-if="chat.recommendList && chat.recommendList.length"
            :guessList="chat.recommendList"
            @click="quickMessage"
          ></WantBox>
          <div v-if="chat.instruction">{{ chat.instruction }}</div>
        </ChatBubble>
      </div>
    </div>

    <div class="chat-authoring">
      <van-field
        autosize
        class="field"
        type="textarea"
        :rows="1"
        v-model="inputText"
        @keydown.enter.prevent="sendMessage()"
        placeholder="问点什么..."
      >
        <template #extra>
          <span class="icon cursor-pointer" @click="sendMessage()"></span>
        </template>
      </van-field>
    </div>
  </div>
</template>

<script setup lang="ts">
import { AiState, AiParams } from './types'
import ChatBubble from './components/ChatBubble.vue'
import ProductOrder from './components/InfoBox/ProductOrder.vue'
import WantBox from './components/WantBox.vue'
import { ref, computed } from 'vue'
import axios from 'axios'
import { showToast } from 'vant'
import { useUserStore } from '@/store/modules/user'
import { getToken } from '@/utils/browser'
import { useChatList } from './composables/useChatList'

// 当前用户信息
const userStore = useUserStore()
const initText = computed(() => {
  const userName = userStore.userInfo?.name
  const orgName = userStore.userInfo?.orgName
  const orgNo = userStore.userInfo?.orgNo
  const isOppein = userStore.isOppein
  if (isOppein) {
    return `${userName} 您好,专属智能助理小派为您服务！`
  } else {
    return `${orgName}(${orgNo})${userName} 您好，专属智能助理小派为您服务！`
  }
})

// 判断当前环境是否在iframe
const isInIframe = window.self !== window.top
function handleClose() {
  if (isInIframe) {
    window.parent.postMessage('close', '*')
  }
}
function handleShrink() {
  if (isInIframe) {
    window.parent.postMessage('shrink', '*')
  }
}

// 聊天列表
const scrollView = ref<HTMLElement | null>(null)
const { chatList, setRobotMessage, createRobotMessage, createUserMessage } = useChatList(scrollView)

// 发送消息
const token = '59c9ad3a-9d84-4471-9636-385956da509a'
const inputText = ref('')
const sessionId = ref('')
// const startId = ref('')
// const topicId = ref('')
const variables = ref<Record<string, any>>({})

function createVariables(vars: Record<string, any>) {
  const keys = [
    'LLM_rewrite_query',
    'date',
    'last_intent',
    'last_response',
    'last_task_prompt',
    'last_user_response',
    'time',
    'week',
  ]
  return Object.keys(vars).reduce((acc: any, key) => {
    if (keys.includes(key)) {
      acc[key] = vars[key]
    }
    return acc
  }, {})
}

async function sendMessage(text?: string) {
  const queryText = text || inputText.value
  createUserMessage(queryText)
  inputText.value = ''
  if (!queryText) {
    showToast('请输入您的问题')
    return
  }
  sendPrompt(queryText)
}

async function sendPrompt(queryText: string) {
  let params: AiParams = {
    queryText: queryText,
    variables: {
      ...createVariables(variables.value),
      oauth2_access_token: getToken(),
    },
  }
  if (sessionId.value) {
    params['sessionId'] = sessionId.value
  }
  const robotChat = createRobotMessage()
  const response = await axios
    .post(
      'https://keyue.cloud.baidu.com/online/core/v5/stream/query',
      {
        ...params,
      },
      {
        withCredentials: false,
        headers: {
          token,
          'Content-Type': 'application/json',
        },
      }
    )
    .catch(err => {
      console.log(err)
    })
    .finally(() => {
      robotChat.waiting = false
    })
  if (response) {
    const dataList = response.data.split('data:') as string[]
    const resList: AiState[] = []
    if (dataList && Array.isArray(dataList)) {
      dataList.forEach(item => {
        if (item) {
          resList.push(JSON.parse(item))
        }
      })
    }
    console.log(resList)
    if (resList.length) {
      if (!sessionId.value) {
        sessionId.value = resList[0].sessionId
      }
      const lastState = resList[resList.length - 1]
      variables.value = lastState.variables
      setRobotMessage(robotChat, resList)
    }
  }
}

function quickMessage(text: string) {
  createUserMessage(text)
  sendPrompt(text)
}

function handleButtonClick(text: string, name: string) {
  createUserMessage(name)
  sendPrompt(text)
}

// 信息处理
</script>

<style lang="postcss">
/* TODO: 后续样式要封装到windicss中 */
.chat-ui {
  --chat-ui_theme: hsl(200, 100%, 50%);
  --chat-ui_theme_compliment: color(var(--chat-ui_theme) hue(+200));
  --chat-ui_theme_text-color: white;
  --chat-ui_bg: hsl(0, 0%, 94%);
  --chat-ui_width: 350px;
  --chat-ui_height: 480px;
  --chat-ui_message_bg: white;
  --chat-ui_message_bg2: hsl(0, 0%, 85%);
  --chat-ui_message_text-color: hsl(0, 0%, 10%);
  --chat-ui_message_font-size: 0.8rem;
  --chat-ui_easing-quick: cubic-bezier(0.075, 0.82, 0.165, 1);

  display: grid;
  grid-auto-flow: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  min-height: 100vh;
  position: relative;
  background: var(--chat-ui_bg);
  overflow: hidden;
  box-shadow: 0 3rem 10rem hsl(0, 0%, 60%);
}

.chat-titlebar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  contain: layout;
  background: var(--chat-ui_theme, blue);
  color: var(--chat-ui_theme_text-color, white);
  box-shadow: 0 0.1rem 1rem hsla(0, 0%, 0%, 0.4);
  overflow: hidden;
  padding: 0.5rem 1rem;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 11;
  will-change: transform;
  transition: transform 0.15s var(--chat-ui_easing-quick);

  & > h5 {
    font-size: 1rem;
    font-weight: normal;
    line-height: 1.1;
    flex: 2;
    margin: 0;
  }
}

.chat-scrollview {
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  /* scroll-snap-type: y proximity; */
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.chat-messagelist {
  display: flex;
  flex-wrap: wrap;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  padding-block: 5rem;
  min-height: 100%;

  & > .chat-cluster:last-child {
    scroll-snap-align: end;
    scroll-margin-block-end: 5rem;
  }
}

.chat-authoring {
  position: absolute;
  z-index: 12;
  bottom: 0;
  right: 0;
  padding: 1rem 0.75rem;
  background: white;
  width: 100%;
  transition: width 0.15s var(--chat-ui_easing-quick);
  & .field {
    background: #fff;
    border: 1px solid #dde3f0;
    border-radius: 8px;
    box-sizing: border-box;
    line-height: 2em;
    padding: 8px 12px;
    position: relative;
    &:hover {
      background-clip: padding-box, border-box;
      background-image: linear-gradient(90deg, #fff, #fff),
        linear-gradient(90deg, #4dcecb, #2468f2, #2468f2, #e45d45);
      background-origin: padding-box, border-box;
      border: 2px solid transparent;
      padding: 7px 11px;
    }
  }
  & .icon {
    background: url(https://unit-web.cdn.bcebos.com/dist/img/sendIcon_29050408.png) no-repeat 50%/24px
      24px;
    height: 32px;
    opacity: 1;
    width: 32px;
  }
}
.chat-avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  margin: 0;
  overflow: hidden;
  display: inline-block;

  & > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.chat-message {
  background-attachment: fixed;
  background-image: linear-gradient(var(--chat-ui_theme), 30%, hotpink);
  background-size: 100% 120%;
  color: white;
  font-size: var(--chat-ui_message_font-size);
  line-height: 1.4;
  padding: 0.5rem 0.75rem;
  margin: 0;
  border-radius: 0.25rem 1rem 1rem 0.25rem;

  &:first-of-type {
    border-radius: 1rem 1rem 1rem 0.25rem;
  }

  &:not(:first-child) {
    margin-top: 3px;
  }
}

[mine='true'] .chat-message {
  background: var(--chat-ui_message_bg2);
  color: var(--chat-ui_message_text-color);
  border-radius: 1rem 0.25rem 0.25rem 1rem;
}
</style>
