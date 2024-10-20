<template>
  <div class="user-profile-component">
    <div class="d-flex align-items-center">
      <img :src="fitUrl" :alt="user.nickName" class="rounded-circle img-thumbnail" />
      <div class="detail ml-2">
        <h6 class="d-block mb-0">{{ user.nickName }}</h6>
        <span class="text-truncate text-muted d-block">{{ user.description }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, PropType } from 'vue'
import { UserProps } from '../store'
import { addColumnAvatar } from '../hooks/helper'
export default defineComponent({
  props: {
    user: {
      // type: Object as UserProps // Object 类型不能被 as 直接声明为自定义类型
      type: Object as PropType<UserProps>, // ProType 将 Object 类型转换成自定义类型
      required: true
    }
  },
  setup(props) {
    const fitUrl = computed(() => {
      addColumnAvatar(props.user, 50, 50) // 图片数据格式化
      const { avatar } = props.user
      return avatar && avatar.fitUrl
    })
    return {
      fitUrl
    }
  }
})
</script>

<style>
.user-profile-component img {
  width: 50px;
  height: 50px;
  /* border: 1px solid #ccc;
  border-radius: 50px; */
}
</style>
