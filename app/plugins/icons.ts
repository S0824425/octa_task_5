import { OhVueIcon, addIcons } from 'oh-vue-icons'
import {
  HiArrowLeft,
  HiBell,
  HiChartBar,
  HiCheck,
  HiChevronDoubleUp,
  HiChevronDown,
  HiClock,
  HiCollection,
  HiDocumentText,
  HiExclamation,
  HiExternalLink,
  HiFilter,
  HiInbox,
  HiMenuAlt4,
  HiPlus,
  HiRefresh,
  HiSearch,
  HiShieldCheck,
  HiUser,
  HiUsers,
  HiViewGrid,
  HiX
} from 'oh-vue-icons/icons/hi'

export default defineNuxtPlugin((nuxtApp) => {
  addIcons(
    HiArrowLeft,
    HiBell,
    HiChartBar,
    HiCheck,
    HiChevronDoubleUp,
    HiChevronDown,
    HiClock,
    HiCollection,
    HiDocumentText,
    HiExclamation,
    HiExternalLink,
    HiFilter,
    HiInbox,
    HiMenuAlt4,
    HiPlus,
    HiRefresh,
    HiSearch,
    HiShieldCheck,
    HiUser,
    HiUsers,
    HiViewGrid,
    HiX
  )
  nuxtApp.vueApp.component('v-icon', OhVueIcon)
})
