<template>
  <div class="signup-page mx-auto p-3 w-330">
    <h5 class="my-4 text-center">注册者也账户</h5>
    <validate-form @form-submit="onFormSubmit">
      <div class="mb-3">
        <label class="form-label">邮箱地址</label>
        <validate-input :rules="emailRules" v-model="formData.email" placeholder="请输入邮箱地址" type="text" />
      </div>
      <div class="mb-3">
        <label class="form-label">昵称</label>
        <validate-input :rules="nameRules" v-model="formData.nickName" placeholder="请输入昵称" type="text" />
      </div>
      <div class="mb-3">
        <label class="form-label">密码</label>
        <validate-input :rules="passwordRules" v-model="formData.password" placeholder="请输入密码" type="password" />
      </div>
      <div class="mb-3">
        <label class="form-label">重复密码</label>
        <validate-input
          :rules="repeatPasswordRules"
          v-model="formData.repeatPassword"
          placeholder="请再次输入密码"
          type="password"
        />
      </div>
      <template #submit>
        <button type="submit" class="btn btn-primary btn-block btn-large">注册新用户</button>
      </template>
    </validate-form>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import ValidateInput, { RulesProp } from '../components/ValidateInput.vue'
import ValidateForm from '../components/ValidateForm.vue'
import createMessage from '../components/createMessage'

export default defineComponent({
  name: 'Signup',
  components: {
    ValidateInput,
    ValidateForm
  },
  setup() {
    const router = useRouter()

    // 4个输入框，需要4个变量，用 reactive 来包裹（相当于 formData 对象的4个属性），形成响应式变量
    const formData = reactive({
      email: '',
      nickName: '',
      password: '',
      repeatPassword: ''
    })

    const emailRules: RulesProp = [
      { type: 'required', message: '电子邮箱地址不能为空' },
      { type: 'email', message: '请输入正确的电子邮箱格式' }
    ]
    const nameRules: RulesProp = [{ type: 'required', message: '昵称不能为空' }]
    const passwordRules: RulesProp = [{ type: 'required', message: '密码不能为空' }]
    const repeatPasswordRules: RulesProp = [
      { type: 'required', message: '重复密码不能为空' },
      {
        type: 'custom',
        // validator 在父组件中自定义的规则，一般都是函数
        validator: () => {
          return formData.password === formData.repeatPassword
        },
        message: '密码不相同'
      }
    ]

    const onFormSubmit = (result: boolean) => {
      if (result) {
        // 所有输入框验证规则均通过
        const payload = {
          email: formData.email,
          password: formData.password,
          nickName: formData.nickName
        }
        axios
          .post('/users', payload)
          .then(data => {
            console.log('注册成功', data)
            createMessage('注册成功 正在跳转登录页面', 'success')
            setTimeout(() => {
              router.push('/login')
            }, 2000)
          })
          .catch(e => e)
      }
    }
    return {
      emailRules, // 不是响应式变量（没有 ref）
      nameRules, // 不是响应式变量（没有 ref）
      passwordRules, // 不是响应式变量（没有 ref）
      repeatPasswordRules, // 不是响应式变量（没有 ref）
      formData, // 响应式变量（对象里面有4个属性变量）
      onFormSubmit // 事件
    }
  }
})
</script>

<style>
.w-330 {
  max-width: 330px;
}
</style>
