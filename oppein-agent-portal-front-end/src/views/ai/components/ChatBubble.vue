<template>
  <div :mine="type === 'user'" class="chat-cluster">
    <div class="chat-avatar" v-if="type === 'robot'">
      <img
        src="https://cdn.dribbble.com/users/37530/screenshots/2937858/drib_blink_bot.gif"
        alt=""
      />
    </div>
    <section>
      <div v-if="waiting" class="chat-message">
        <van-loading size="16px" />
      </div>
      <template v-else-if="!waiting">
        <div v-if="handleText && handleText.length" class="chat-message">
          <template v-for="text of handleText">
            <div v-if="text.type === 'text'" v-html="text.text"></div>
            <div v-if="text.type === 'button'" class="my-2">
              <van-button
                class="!mr-2"
                v-for="item in text.json"
                :key="item.value"
                type="primary"
                plain
                size="small"
                @click="$emit('onClickButton', item.value, item.label)"
              >
                {{ item.label }}
              </van-button>
            </div>
          </template>
        </div>
        <div v-if="richTextWithHandle" class="chat-message">
          <ImagePreview :id="queryId">
            <div v-html="richTextWithHandle"></div>
          </ImagePreview>
        </div>
        <slot />
      </template>
    </section>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
interface TextCard {
  type: 'button' | 'text'
  text: string
  json?: any
}

const props = withDefaults(
  defineProps<{
    text?: string | string[]
    type: 'robot' | 'user'
    waiting?: boolean
    richText?: string
    queryId?: string
  }>(),
  {
    waiting: false,
  }
)

const handleText = computed(() => {
  if (props.text && typeof props.text === 'string') {
    return [handleTextType(props.text)]
  } else if (props.text && Array.isArray(props.text)) {
    return props.text.map(t => handleTextType(t))
  }
  return ''
})
function handleTextType(text: string): TextCard {
  // 按钮类型： 文本来头带有button:
  if (text.startsWith('button:')) {
    const str = text.replace('button:', '')
    return {
      type: 'button',
      text: '',
      json: JSON.parse(str),
    }
  } else {
    return {
      type: 'text',
      text: text,
    }
  }
}
const richTextWithHandle = computed(() => {
  let text = props.richText
  if (!text) return text
  // Img标签的src属性,如果src里面开头是http或者https则不替换，否则替换为加上	https://keyue.cloud.baidu.com
  text = text.replace(/<img src="\/(?!http|https)/g, '<img src="https://keyue.cloud.baidu.com/')
  // a标签加上target="_blank"
  text = text.replace(/<a /g, '<a target="_blank" ')
  return text
})
</script>
<style lang="postcss" scoped>
.chat-cluster {
  margin: 0.25rem 3rem 0.75rem 0.5rem;
  display: flex;
  flex-wrap: wrap;
  align-self: flex-start;
  align-items: flex-end;

  &[mine='true'] {
    margin-left: 3rem;
    margin-right: 0.5rem;
    align-self: flex-end;

    & > section {
      align-items: flex-end;
    }
  }

  & > .chat-avatar {
    margin-right: 0.5rem;
    bottom: 1rem;
    position: sticky;
  }

  & > section {
    flex: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    flex-direction: column;

    & > h3 {
      margin: 0 0 0 0.7rem;
      font-size: 0.7rem;
      font-weight: lighter;
      color: hsl(0, 0%, 60%);
    }
  }
}
</style>
