<template>
  <teleport to="#back">
    <!-- teleport 动态创建一个根节点，跟 #app 平级（配合下面的 document.createElement） -->
    <div
      class="d-flex justify-content-center align-items-center h-100 w-100 loading-container"
      :style="{ backgroundColor: background || '' }"
    >
      <div class="loading-content">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">{{ text || 'loading' }}</span>
        </div>
        <p v-if="text" class="text-primary small">{{ text }}</p>
      </div>
    </div>
  </teleport>
</template>

<script lang="ts">
import { defineComponent, onUnmounted } from 'vue'

export default defineComponent({
  props: {
    text: {
      type: String
    },
    background: {
      type: String
    }
  },
  setup() {
    // #back 节点的标签不要在根文件.html中写死，它要能动态创建
    // 所以在 setup() 的钩子函数中，创建一个 #back 的根节点
    const node = document.createElement('div')
    node.id = 'back'
    document.body.appendChild(node)

    // 组件销毁时，动态创建的节点 #back 也跟着销毁
    onUnmounted(() => {
      document.body.removeChild(node)
    })
  }
})
</script>

<style>
.loading-container {
  background: rgba(255, 255, 255, 0.5);
  z-index: 100;
  position: fixed;
  top: 0;
  left: 0;
}
.loading-container {
  text-align: center;
}
</style>
