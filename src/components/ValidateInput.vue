<template>
  <div class="validate-input-container pb-3">
    <!-- 动态显示 class 节点 -->
    <!-- :class="{'is-invalid': inputRef.error}" -->
    <!-- v-model="inputRef.val" input组件自带的双向数据绑定 -->
    <!-- 将组件自带的双向数据绑定 v-model 改为自定义双向数据绑定 :value @input -->
    <!-- v-bind="$attrs" 将父组件传参的 非props 参数，绑定到当前dom节点 -->
    <input
      v-if="tag !== 'textarea'"
      class="form-control"
      :class="{ 'is-invalid': inputRef.error }"
      v-model="inputRef.val"
      @blur="validateInput"
      v-bind="$attrs"
    />
    <textarea
      v-else
      class="form-control"
      :class="{ 'is-invalid': inputRef.error }"
      v-model="inputRef.val"
      @blur="validateInput"
      v-bind="$attrs"
    />
    <!-- <input
      v-if="tag !== 'textarea'"
      class="form-control"
      :class="{ 'is-invalid': inputRef.error }"
      :value="inputRef.val"
      @input="updateValue"
      @blur="validateInput"
      v-bind="$attrs"
    />
    <textarea
      v-else
      class="form-control"
      :class="{ 'is-invalid': inputRef.error }"
      :value="inputRef.val"
      @input="updateValue"
      @blur="validateInput"
      v-bind="$attrs"
    /> -->
    <span v-if="inputRef.error" class="invalid-feedback">{{ inputRef.message }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, PropType, onMounted, watch, computed } from 'vue'
// 导入默认包裹组件 变量响应式组件 参数类型响应式组件

import { emitter } from './ValidateForm.vue'

const emailReg = /^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/

interface RuleProp {
  type: 'required' | 'email' | 'custom' // 接口参数类型，可以是具体的字符串 数字 等
  message: string // 接口参数类型，首位字母小写
  validator?: () => boolean // ? 这个表示选填；接口类型也可以是个函数
}

export type RulesProp = RuleProp[]
export type TagType = 'input' | 'textarea'

export default defineComponent({
  props: {
    // 如果规则只有一条，那么直接写在变量名后面即可（少用）
    // 将普通数组转换为带有类型的响应式数组
    rules: Array as PropType<RulesProp>,
    modelValue: String, // 相当于父组件的 v-model 参数

    // 如果规则有两条以及两条以上，那么就用花括号 {} 来包裹（常用）
    tag: {
      type: String as PropType<TagType>, // 子组件参数类型的 type ，首位字母大写
      default: 'input'
    }
  },

  // 如果父组件传了 非props 的参数，那么这些参数将渲染到根元素上
  // 使用以下这行代码就可避免
  inheritAttrs: false,

  setup(props, context) {
    // console.log(context)
    const inputRef = reactive({
      // val: props.modelValue || '', // 在 setup 中定义，只有第一次初始化时，才会声明，这里是同步的（所以还需要在 watch 中声明，异步的）
      val: computed({
        // 计算属性可以实时监听（相当于 watch 的作用）
        get: () => props.modelValue || '', // 赋值（相当于 :value 的作用）
        set: val => {
          // 输入框事件（相当于 @input 事件）
          context.emit('update:modelValue', val)
          // context.emit 子组件向父组件传递参数
          // 第一个参数 update 固定写法；modelValue 与父组件 props 里面的传参一致
          // 第二个参数 targetValue 就是实时输入的值，将它传回给父组件
        }
      }),
      error: false,
      message: ''
    })

    // 每次输入框改变时，都会触发 watch 和 updateValue ，对应着的就是上面的 :value 和 @input
    // 优化：不要这种方式了，在 inputRef.val 初始化时，用计算属性，get 相当于赋值；set 相当于 @input 事件

    // watch(
    //   // modelValue 是会实时变化的，所以需要实时监听
    //   // 第一个参数如果只填 props.modelValue 会报错，因为 watch 接收的第一个参数要求响应式，所以就用箭头函数来转换
    //   () => props.modelValue,
    //   newValue => {
    //     console.log('监听input框')
    //     inputRef.val = newValue || ''
    //   }
    // )

    // const updateValue = (e: KeyboardEvent) => {
    //   console.log('input框输入')
    //   // e: KeyboardEvent 键盘敲击事件
    //   // e.target as HTMLInputElement 获取dom节点
    //   const targetValue = (e.target as HTMLInputElement).value
    //   inputRef.val = targetValue

    //   // context.emit 子组件向父组件传递参数
    //   // 第一个参数 update 固定写法；modelValue 与父组件 props 里面的传参一致
    //   // 第二个参数 targetValue 就是实时输入的值，将它传回给父组件
    //   context.emit('update:modelValue', targetValue)
    // }

    const validateInput = () => {
      if (props.rules) {
        const allPassed = props.rules.every(rule => {
          // 数组的 every 方法，每一项都为 true ，才返回 true ，只要有一项为 false ，那就为 false
          // 最后将返回的 passed ，赋值给 allPassed
          let passed = true
          inputRef.message = rule.message
          switch (rule.type) {
            case 'required':
              passed = inputRef.val.trim() !== ''
              break
            case 'email':
              passed = emailReg.test(inputRef.val)
              break
            case 'custom':
              passed = rule.validator ? rule.validator() : true
              break
            default:
              break
          }
          return passed
        })
        inputRef.error = !allPassed
        return allPassed
      }
      return true
    }

    onMounted(() => {
      emitter.emit('form-item-created', validateInput)
    })
    return {
      inputRef,
      validateInput
      // updateValue
    }
  }
})
</script>

<style></style>
