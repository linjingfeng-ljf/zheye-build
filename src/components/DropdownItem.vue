<template>
  <li class="dropdown-option" :class="{'is-disabled':disabled}">
    <slot></slot>
    <!-- 插槽里面放在 a 标签，供跳转和显示选项名（在 GlobalHeader.vue 文件中可看到） -->
  </li>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'DropdownItem',
  props: {
    disabled: {
      type: Boolean,
      default: false
    }
  }
})
</script>

<style>
/* 类名后面加上 * ，这是通配符，表示类名下的所有子类，都必须用这个 css 样式 */
/* 使用在本例中 */
/* 如果没有加上 * ，slot 插槽里面的 a 标签用不了这个 css 样式 */
/* 加上 * ，slot 插槽里面的 a 标签可以用这个 css 样式 */

.dropdown-option.is-disabled * {
  color: #6c757d;
  pointer-events: none;
  /* pointer-events 点击事件无效 */
  background-color: transparent;
  /* transparent 背景颜色设为透明 */
}
</style>
