// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import RequestComments from '../../app/components/requests/RequestComments.vue'

const stubs = {
  AppAvatar: true,
  AppButton: { template: '<button type="submit"><slot /></button>' },
  AppEmptyState: true
}

function mountComments(props: { comments: Array<Record<string, unknown>>; busy?: boolean }) {
  return mount(RequestComments, {
    props,
    global: { stubs }
  })
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('BUG-1: двойная отправка комментария', () => {
  it('двойной submit не отправляет комментарий дважды', async () => {
    const wrapper = mountComments({ comments: [] })
    await wrapper.find('textarea').setValue('Первый комментарий')

    const form = wrapper.find('form')
    await form.trigger('submit')
    await form.trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('submit')).toHaveLength(1)
    expect(wrapper.emitted('submit')![0]).toEqual(['Первый комментарий'])
  })

  it('двойной Ctrl+Enter тоже отправляет один раз', async () => {
    const wrapper = mountComments({ comments: [] })
    await wrapper.find('textarea').setValue('Через хоткей')

    const textarea = wrapper.find('textarea')
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await flushPromises()

    expect(wrapper.emitted('submit')).toHaveLength(1)
  })

  it('после отправки поле очищается и повторная отправка пустого текста не происходит', async () => {
    const wrapper = mountComments({ comments: [] })
    await wrapper.find('textarea').setValue('Текст')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })

  it('пока родитель busy — отправка заблокирована', async () => {
    const wrapper = mountComments({ comments: [], busy: true })
    await wrapper.find('textarea').setValue('Заблокировано')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.emitted('submit')).toBeUndefined()
  })
})
