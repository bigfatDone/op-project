import { ref, reactive, Ref } from 'vue'
import { Chat, AiState, Reply } from '../types'
import { isEmptyObject } from '@/utils'

type TextList = { nodeId?: string; text: string }[]
interface ReplyWithNode extends Reply {
  nodeId?: string
}

export function useChatList(ele: Ref<HTMLElement | null>) {
  function setScroll() {
    setTimeout(() => {
      if (!ele.value) {
        return
      }
      ele.value.scrollTop = ele.value.scrollHeight
    }, 26)
  }

  const chatList = ref<Chat[]>([])
  function createUserMessage(text: string) {
    chatList.value.push(
      reactive({
        type: 'user',
        text,
      })
    )
    setScroll()
  }
  function createRobotMessage(): Chat {
    const item = reactive<Chat>({
      type: 'robot',
      waiting: true,
      text: '',
      richText: '',
    })
    chatList.value.push(item)
    setScroll()
    return item
  }

  function setRobotMessage(chat: Chat, stateList: AiState[]) {
    const lastState = stateList[stateList.length - 1]
    chat.queryId = lastState.queryId
    // 处理接口信息
    chat.variables = lastState.variables
    // 处理指令
    if (lastState.answer[0]?.instruction && !isEmptyObject(lastState.answer[0]?.instruction)) {
      chat.instruction = lastState.answer[0]?.instruction
    }
    // 处理文本信息
    const replyList: ReplyWithNode[] = []
    stateList.forEach(item => {
      if (item.answer && item.answer.length) {
        item.answer.forEach(a => {
          if (a.reply && a.reply.text) {
            replyList.push({
              ...a.reply,
              nodeId: a.nodeId,
            })
          }
        })
      }
    })
    const textList: TextList = []
    replyList.forEach(reply => {
      if (reply.type === 1) {
        textList.push({ nodeId: reply.nodeId, text: reply.text })
      }
      if (reply.type === 3) {
        chat.richText = reply.text
      }
    })

    if (textList.length) {
      // 遍历textList,相同的nodeId合并到一起
      const textNodeMap: Record<string, string> = {
        default: '',
      }
      textList.forEach(t => {
        if (t.nodeId) {
          if (textNodeMap[t.nodeId] === undefined) {
            textNodeMap[t.nodeId] = ''
          }
          textNodeMap[t.nodeId] += t.text
        } else {
          textNodeMap['default'] += t.text
        }
      })
      chat.text = []
      Object.values(textNodeMap).forEach(val => {
        if (val && !val.startsWith('hidden:')) {
          ;(chat.text as string[]).push(val.replace(/\n/g, '<br/>'))
        }
      })
    }

    // 处理推荐列表
    const recommendList: string[] = lastState.recommendList || []
    if (recommendList && recommendList.length) {
      chat.recommendList = recommendList
    }

    setScroll()
  }

  return {
    chatList,
    createUserMessage,
    createRobotMessage,
    setRobotMessage,
  }
}
