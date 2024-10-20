<template>
  <teleport to="#message">
    <!-- teleport 动态创建一个根节点，跟 #app 平级（配合下面的 useDOMCreate('message')）  -->
    <div
      class="alert alert-dismissible message-info fixed-top w-50 mx-auto d-flex justify-content-between mt-2"
      role="alert"
      :class="classObject"
      v-if="isVisible"
    >
      <span>{{ message }}</span>
      <!-- @click.prevent 点击事件上面最好都加上 .prevent 阻止冒泡 -->
      <!-- <button type="button" class="close" aria-label="Close" @click.prevent="hide">
        <span aria-hidden="true">&times;</span>
      </button> -->
      <button type="button" class="btn-close" @click.prevent="hide" aria-label="Close"></button>
    </div>
  </teleport>
</template>

<script lang="ts">
// 创建简单组件有两种方式：
// 方式一：在 .vue 文件中创建，父组件以 dom 标签的形式引用
// 方式一优缺点：创建简单，只要一个文件；父组件引用比较麻烦
// 方式二：在 .ts 文件中创建，创建一个函数，函数里面仍然需要方式一的 .vue 文件
// 方式二优缺点：创建复杂，需要两个文件；父组件引用简单，只要调用函数即可

import { defineComponent, PropType, ref } from 'vue'
import useDOMCreate from '../hooks/useDOMCreate'

export type MessageType = 'success' | 'error' | 'default'
export default defineComponent({
  props: {
    message: String,
    type: {
      type: String as PropType<MessageType>,
      default: 'default'
    }
  },

  // emits 声明自定义事件（父组件使用：@close-message）
  // 留给父组件使用自定义事件，有两个规定写法：1、emits 先声明；2、context.emit() 使用
  emits: ['close-message'],

  setup(props, context) {
    useDOMCreate('message') // 动态创建一个根节点

    const isVisible = ref(true)
    const classObject = {
      'alert-success': props.type === 'success',
      'alert-danger': props.type === 'error',
      'alert-primary': props.type === 'default'
    }
    const hide = () => {
      isVisible.value = false

      // 第一个参数 'close-message' 自定义事件的名称；第二个参数 true ，传参给父组件
      context.emit('close-message', true)
    }
    return {
      classObject, // 响应式变量（ref）
      isVisible, // 不是响应式变量（没有 ref）
      hide // 事件
    }
  }
})
</script>
