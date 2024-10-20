<template>
  <form class="validate-form-container">
    <!-- 默认插槽：不写 name="default" -->
    <!-- <slot name="default"></slot> -->
    <slot></slot>
    <!-- @click.prevent 防止事件的冒泡 -->
    <div class="submit-area" @click.prevent="submitForm">
      <!-- 创建具名插槽 name="submit" -->
      <slot name="submit">
        <button type="submit" class="btn btn-primary">提交</button>
      </slot>
    </div>
  </form>
</template>

<script lang='ts'>
import { defineComponent, onUnmounted } from 'vue'

// 事件监听插件
import mitt from 'mitt'

type ValidateFun = () => boolean

// 创建监听实例
export const emitter = mitt()
export default defineComponent({
  // emits 声明自定义事件（父组件使用：@form-submit）
  // 如果该事件不需要验证的话，可以省略事件验证，对象的形式改成数组的形式
  // emits: {
  //   'form-submit': null
  // }
  emits: ['form-submit'],
  // 留给父组件使用自定义事件，有两个规定写法：1、emits 先声明；2、context.emit() 使用
  setup(props, context) {
    const funcArr: ValidateFun[] = []
    const submitForm = () => {
      // 以下方式（有bug）：数组的 .every 方法，第一个出错时，就会报错，停止遍历，这样就不能知道每一项的错误了
      // const result = funcArr.every(func => func())

      // 以下方式（正确）：先数组的 .map 方法，遍历所有的项，返回布尔值的数组。最后再 .every 方法，判断所有的对错
      const result = funcArr.map(func => func()).every(result => result)

      // 第一个参数 'form-submit' 自定义事件的名称；第二个参数 result ，传参给父组件
      context.emit('form-submit', result)
    }

    // 由 mitt 插件决定了 传入的 test 或者 func 可以不填，所以传参的类型是 test: string | undefined 或者是 func?: ValidateFun
    // const callback = (test: string | undefined) => {
    const callback = (func?: ValidateFun) => {
      // console.log('父子组件通讯', func)
      if (func) {
        funcArr.push(func)
      }
    }

    // 声明监听事件（.on 与 .off 一定要一起使用）
    emitter.on('form-item-created', callback)
    onUnmounted(() => {
      // 在销毁的钩子函数里面，销毁监听事件
      emitter.off('form-item-created', callback)
    })
    return {
      submitForm
    }
  }
  // mounted() {
  //   // vue3 不存在 $on 的方法了
  //   this.$on('item-created', () => {})
  // }
})
</script>
