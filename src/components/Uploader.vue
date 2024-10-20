<template>
  <div class="file-upload">
    <!-- v-bind="$attrs" 属性接收父组件的非 props 参数（与下面的 inheritAttrs: false 相对应 ） -->
    <div class="file-upload-container" @click.prevent="triggerUpload" v-bind="$attrs">
      <!-- slot 插槽自定义上传组件的样式，name 作为标识 -->
      <slot v-if="fileStatus === 'loading'" name="loading">
        <button class="btn btn-primary">正在上传...</button>
      </slot>
      <!-- slot 插槽，可以将子组件的变量传回去给父组件，:uploadedData -->
      <slot v-else-if="fileStatus === 'success'" name="success" :uploadedData="uploadedData">
        <button class="btn btn-primary">上传成功</button>
      </slot>
      <slot v-else name="default">
        <button class="btn btn-primary">点击上传</button>
      </slot>
    </div>
    <input type="file" class="file-input d-none" ref="fileInput" @change="handleFileChange" />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, PropType, watch } from 'vue'
import axios from 'axios'

type UploadStatus = 'ready' | 'loading' | 'success' | 'error'
type CheckFunction = (file: File) => boolean
export default defineComponent({
  props: {
    action: {
      type: String,
      required: true
    },
    beforeUpload: {
      type: Function as PropType<CheckFunction>
    },
    uploaded: {
      type: Object
    }
  },

  // 禁止父组件的非 props 传参，给子组件的根节点
  inheritAttrs: false,

  // 子组件自定事件，留给父组件使用，有两个规定写法：1、emits 先声明；2、context.emit() 使用
  emits: ['file-uploaded', 'file-uploaded-error'],

  setup(props, context) {
    const fileInput = ref<HTMLInputElement | null>(null)
    const fileStatus = ref<UploadStatus>(props.uploaded ? 'success' : 'ready') // 在 setup 中定义，只有第一次初始化时，才会声明，这里是同步的（所以还需要在 watch 中声明，异步的）
    const uploadedData = ref(props.uploaded) // 在 setup 中定义，只有第一次初始化时，才会声明，这里是同步的（所以还需要在 watch 中声明，异步的）

    watch(
      // uploaded 是会实时变化的，所以需要实时监听
      // 第一个参数如果只填 props.uploaded 会报错，因为 watch 接收的第一个参数要求响应式，所以就用箭头函数来转换
      () => props.uploaded,
      newValue => {
        fileStatus.value = 'success'
        uploadedData.value = newValue
      }
    )

    // 通过 button 按钮（好看的样式），点击去触发原生的 input 上传文件框（丑的样式）
    const triggerUpload = () => {
      if (fileInput.value) {
        fileInput.value.click()
      }
    }
    const handleFileChange = (e: Event) => {
      const { files } = e.target as HTMLInputElement
      if (files) {
        // 上传前，先对文件进行判断
        if (props.beforeUpload) {
          const result = props.beforeUpload(files[0])
          if (!result) {
            // 文件不符合规范，代码不再执行
            return
          }
        }
        fileStatus.value = 'loading'

        // const files = Array.from(files)
        // console.log(files, files[0])
        // Array.from 将类数组转换为真正的数组，但是这里的 files ，本身也可以拿到 files[0] ，所以可以不用 Array.from

        const formData = new FormData()
        formData.append('file', files[0])

        // axios 上传文件的固定写法，三个参数（一 url；二 formData实例；三 请求头）
        axios
          .post(props.action, formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
          .then(res => {
            uploadedData.value = res.data
            console.log('上传文件的成功回调', res.data)
            fileStatus.value = 'success'
            context.emit('file-uploaded', res.data)
          })
          .catch(err => {
            console.log('上传文件的失败回调', err)
            fileStatus.value = 'error'
            context.emit('file-uploaded-error', { err })
          })
          .finally(() => {
            if (fileInput.value) {
              // fileInput.value 是上传文件框的 dom 节点， .value = '' 清空上传的文件
              fileInput.value.value = ''
            }
          })
      }
    }
    return {
      fileInput,
      fileStatus,
      uploadedData,
      triggerUpload,
      handleFileChange
    }
  }
})
</script>
