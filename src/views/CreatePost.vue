<template>
  <div class="create-post-page">
    <h4>{{ isEditMode ? '编辑文章' : '新建文章' }}</h4>
    <!-- <input type="file" name="file" @change.prevent="handleFileChange" /> -->
    <Uploader
      action="/upload"
      :beforeUpload="beforeUpload"
      :uploaded="uploadedData"
      @file-uploaded="handleFileUploaded"
      class="d-flex align-items-center justify-content-center bg-light text-secondary w-100 my-4 file-upload-container"
    >
      <h2>点击上传头图</h2>
      <template #loading>
        <div class="d-flex">
          <div class="spinner-border text-secondary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <h2>正在上传</h2>
        </div>
      </template>
      <template #success="dataProps">
        <div class="uploaded-area">
          <img :src="dataProps.uploadedData.data.url" />
          <h3>点击重新上传</h3>
        </div>
      </template>
    </Uploader>
    <validate-form @form-submit="onFormSubmit">
      <div class="mb-3">
        <label class="form-label">文章标题：</label>
        <validate-input :rules="titleRules" v-model="titleVal" type="text" placeholder="请输入文章标题" />
      </div>
      <div class="mb-3">
        <label class="form-label">文章详情：</label>
        <!-- :rules 用于变量；v-model 用于双向绑定；tag 用于固定字符串（这三个是 props 属性）-->
        <!-- rows type placeholder 这三个是非 props 属性，绑定在子组件的 v-bind="$attrs" 标签上 -->
        <validate-input
          :rules="contentRules"
          v-model="contentVal"
          tag="textarea"
          rows="10"
          type="text"
          placeholder="请输入文章详情"
        />
      </div>
      <template #submit>
        <button class="btn btn-primary btn-large">{{ isEditMode ? '更新文章' : '发表文章' }}</button>
      </template>
    </validate-form>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
// 在 .vue 文件调用 路由router 和 状态管理器store ，是用它们固有的方法 useRouter 和 useStore（import）
// 在 .ts 文件调用 路由router 和 状态管理器store ，是用文件路径的方式（import）

import axios from 'axios'
import { PostProps, ResponseType, ImageProps } from '../store'
import ValidateInput, { RulesProp } from '../components/ValidateInput.vue'
import ValidateForm from '../components/ValidateForm.vue'
import Uploader from '../components/Uploader.vue'
import createMessage from '../components/createMessage'
import { beforeUploadCheck } from '../hooks/helper'

export default defineComponent({
  name: 'Create',
  components: {
    ValidateInput,
    ValidateForm,
    Uploader
  },
  setup() {
    const router = useRouter() // 用于路由的跳转
    const route = useRoute() // 用于获取路由的参数
    const store = useStore()
    const isEditMode = !!route.query.id // 获取路由的传参，!! 转换为布尔值
    const uploadedData = ref()
    let imageId = ''

    const titleVal = ref('')
    const titleRules: RulesProp = [{ type: 'required', message: '文章标题不能为空' }]
    const contentVal = ref('')
    const contentRules: RulesProp = [{ type: 'required', message: '文章详情不能为空' }]

    onMounted(() => {
      if (isEditMode) {
        store.dispatch('fetchPost', route.query.id).then((rawData: ResponseType<PostProps>) => {
          // rawData: ResponseType<PostProps> 接口的返回数据，给它自定义类型
          const currentPost = rawData.data
          if (currentPost.image) {
            uploadedData.value = { data: currentPost.image }
            // uploadedData 是要传递给子组件 Uploader 的，所以它的数据格式要跟子组件的匹配
            titleVal.value = currentPost.title || ''
            contentVal.value = currentPost.content || ''
          }
        })
      }
    })

    // 这个函数的某些代码是固定写死的，跟着模仿即可
    const handleFileChange = (e: Event) => {
      const { files } = e.target as HTMLInputElement
      console.log('上传文件', files)
      if (files) {
        // 拿到上传的文件 uploadedFile
        const uploadedFile = files[0]

        // 创建一个 form 表单实例
        const formData = new FormData()
        formData.append(uploadedFile.name, uploadedFile)
        axios
          .post('/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
          .then(res => {
            console.log('上传文件的回调', res)
          })
      }
    }

    const beforeUpload = (file: File) => {
      const result = beforeUploadCheck(file, { format: ['image/jpeg', 'image/png'], size: 1 })
      const { passed, error } = result
      if (error === 'format') {
        createMessage('上传图片只能是 JPG/PNG 格式', 'error')
      } else if (error === 'size') {
        createMessage('上传图片大小不能超过 1M', 'error')
      }
      return passed
    }

    const handleFileUploaded = (rawData: ResponseType<ImageProps>) => {
      if (rawData.data._id) {
        imageId = rawData.data._id
      }
    }

    const onFormSubmit = (result: boolean) => {
      if (result) {
        const { column, _id } = store.state.user
        if (column) {
          const newPost: PostProps = {
            title: titleVal.value,
            content: contentVal.value,
            column,
            author: _id
          }
          if (imageId) {
            newPost.image = imageId
          }

          // store.commit('createPost', newPost)
          // // commit 是固定写法，它去调用 store 里面的 mutations 方法（同步）
          // // createPost 则对应着 mutations 里面的方法名
          // // newPost 传参
          // router.push({ name: 'column', params: { id: column } })

          const actionName = isEditMode ? 'updatePost' : 'createPost'
          const sendData = isEditMode ? { id: route.query.id, payload: newPost } : newPost

          // store.dispatch('createPost', newPost).then(() => {
          store.dispatch(actionName, sendData).then(() => {
            createMessage('发表成功，2秒后跳转到文章页面', 'success', 2000)
            setTimeout(() => {
              router.push({ name: 'column', params: { id: column } })
            }, 2000)
          })
        }
      }
    }

    return {
      titleVal, // 响应式变量（ref）
      titleRules, // 不是响应式变量（没有 ref）
      contentVal, // 响应式变量（ref）
      contentRules, // 不是响应式变量（没有 ref）
      uploadedData, // 响应式变量（ref）
      isEditMode, // 不是响应式变量（没有 ref）
      onFormSubmit, // 事件
      handleFileChange, // 事件
      beforeUpload, // 事件
      handleFileUploaded // 事件
    }
  }
})
</script>

<style>
.create-post-page .file-upload-container {
  height: 200px;
  cursor: pointer;
  overflow: hidden;
}

.create-post-page .file-upload-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* object-fit: cover 图片在容器内的填充方式，这里是占满宽或高的某一个方向 */
}

.uploaded-area {
  position: relative;
}

.uploaded-area h3 {
  display: none;
  position: absolute;
  color: #999;
  text-align: center;
  width: 100%;
  top: 50%;
}

.uploaded-area:hover h3 {
  display: block;
}
</style>
