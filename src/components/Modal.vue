<template>
  <teleport to="#modal">
    <!-- teleport 动态创建一个根节点，跟 #app 平级（配合下面的 useDOMCreate('modal')）  -->
    <div class="modal d-block" tabindex="-1" v-if="visible">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ title }}</h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true" @click="onClose">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <!-- slot 插槽，供父组件传递具体内容 -->
            <slot></slot>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-dismiss="modal" @click="onClose">取消</button>
            <button type="button" class="btn btn-primary" @click="onConfirm">确定</button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import useDOMCreate from '../hooks/useDOMCreate'
export default defineComponent({
  name: 'modal',

  props: {
    title: String,
    visible: {
      type: Boolean,
      default: false
    }
  },

  // 子组件自定事件，留给父组件使用，有两个规定写法：1、emits 先声明；2、context.emit() 使用
  emits: ['modal-on-close', 'modal-on-confirm'],

  setup(props, context) {
    useDOMCreate('modal') // 动态创建一个根节点

    const onClose = () => {
      context.emit('modal-on-close')
    }
    const onConfirm = () => {
      context.emit('modal-on-confirm')
    }

    return {
      onClose,
      onConfirm
    }
  }
})
</script>
