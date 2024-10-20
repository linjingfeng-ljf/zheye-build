<template>
  <div class="login-page mx-auto p-3 w-330">
    <h5 class="my-4 text-center">登录到者也</h5>
    <validate-form @form-submit="onFormSubmit">
      <div class="mb-3">
        <label class="form-label">邮箱地址</label>
        <validate-input
          :rules="emailRules"
          v-model="emailVal"
          placeholder="请输入邮箱地址"
          type="text"
          ref="inputRef"
        />
      </div>
      <div class="mb-3">
        <label class="form-label">密码</label>
        <validate-input :rules="passwordRules" v-model="passwordVal" placeholder="请输入密码" type="password" />
      </div>
      <template #submit>
        <button type="submit" class="btn btn-primary btn-block btn-large">登录</button>
      </template>
    </validate-form>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'

import { useRouter } from 'vue-router'
// useRoute 获取路由信息，useRouter 设置路由跳转信息

import { useStore } from 'vuex'

import ValidateInput, { RulesProp } from '../components/ValidateInput.vue'
import ValidateForm from '../components/ValidateForm.vue'
import createMessage from '../components/createMessage'

export default defineComponent({
  name: 'Login',
  components: {
    ValidateInput,
    ValidateForm
  },

  setup() {
    const router = useRouter()
    const store = useStore()
    const emailVal = ref('')
    const emailRules: RulesProp = [
      { type: 'required', message: '电子邮箱地址不能为空' },
      { type: 'email', message: '请输入正确的电子邮箱格式' }
    ]
    const passwordVal = ref('')
    const passwordRules: RulesProp = [{ type: 'required', message: '密码不能为空' }]
    const onFormSubmit = (result: boolean) => {
      if (result) {
        // router.push({ name: 'column', params: { id: 1 } })
        // js 路由跳转的写法，跟 router-link 标签的 :to 属性跳转写法一样的（对象形式）

        // router.push('/')
        // store.commit('login')
        // commit 是固定写法，它去调用 store 里面的 mutations 方法（同步）
        // login 则对应着 mutations 里面的方法名

        const payload = {
          email: emailVal.value,
          password: passwordVal.value
        }
        store
          .dispatch('loginAndFetch', payload)
          .then(data => {
            // 成功的回调
            console.log('获取token', data)
            createMessage('登录成功 2秒后跳转首页', 'success', 2000)
            setTimeout(() => {
              router.push('/')
            }, 2000)
          })
          // 失败的回调（main.ts 文件的 return Promise.reject() 一定要写，导致这里也必须跟着写）
          .catch(e => e)
      }
    }
    return {
      emailRules,
      emailVal,
      passwordVal,
      passwordRules,
      onFormSubmit
    }
  }
})
</script>
