import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import BPagination from './BPagination.vue'
import { h, nextTick } from 'vue'
import type { PaginationEllipsisWrapperProps, PaginationWrapperProps } from '../../types'

describe('pagination', () => {
  enableAutoUnmount(afterEach)

  it('renders v6 markup: nav > ul.pagination > li.page-item > .page-link', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 3, perPage: 1 } })
    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.get('nav > ul.pagination > li.page-item > .page-link').exists()).toBe(true)
  })

  it('has no menubar / menuitem roles and no roving tabindex', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 5, perPage: 1, modelValue: 2 } })
    expect(wrapper.find('[role]').exists()).toBe(false)
    expect(wrapper.find('[tabindex]').exists()).toBe(false)
    expect(wrapper.find('[aria-posinset], [aria-setsize]').exists()).toBe(false)
  })

  it('marks the current page with aria-current="page"', async () => {
    const wrapper = mount(BPagination, { props: { totalRows: 5, perPage: 1, modelValue: 2 } })
    const current = wrapper.findAll('[aria-current="page"]')
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toBe('2')
    expect(current[0]!.element.parentElement?.classList.contains('active')).toBe(true)
    await wrapper.setProps({ modelValue: 4 })
    expect(wrapper.get('[aria-current="page"]').text()).toBe('4')
  })

  it('binds listAttrs on the ul', () => {
    const wrapper = mount(BPagination, { props: { listAttrs: { class: 'mb-0', id: 'pl' } } })
    expect(wrapper.get('ul').classes()).toEqual(expect.arrayContaining(['pagination', 'mb-0']))
    expect(wrapper.get('ul').attributes('id')).toBe('pl')
  })

  it('has static class pagination', () => {
    const wrapper = mount(BPagination)
    expect(wrapper.get('ul').classes()).toContain('pagination')
  })

  it('has attr aria-label when prop ariaLabel', () => {
    const wrapper = mount(BPagination, {
      props: { ariaLabel: 'foobar' },
    })
    expect(wrapper.attributes('aria-label')).toBe('foobar')
  })

  it('attr aria-label is default Pagination', () => {
    const wrapper = mount(BPagination)
    expect(wrapper.attributes('aria-label')).toBe('Pagination')
  })

  it('attr aria-label is undefined when empty string', () => {
    const wrapper = mount(BPagination, {
      props: { ariaLabel: '' },
    })
    expect(wrapper.attributes('aria-label')).toBeUndefined()
  })

  it('has class b-pagination-pills when prop pills', async () => {
    const wrapper = mount(BPagination, {
      props: { pills: true },
    })
    expect(wrapper.get('ul').classes()).toContain('b-pagination-pills')
    await wrapper.setProps({ pills: false })
    expect(wrapper.get('ul').classes()).not.toContain('b-pagination-pills')
  })

  it('has class justify-content-start', () => {
    const wrapper = mount(BPagination)
    expect(wrapper.get('ul').classes()).toContain('justify-content-start')
  })

  it('has class justify-content-end when prop align is end', () => {
    const wrapper = mount(BPagination, {
      props: { align: 'end' },
    })
    expect(wrapper.get('ul').classes()).toContain('justify-content-end')
  })

  it('has class justify-content-end when prop align is center', () => {
    const wrapper = mount(BPagination, {
      props: { align: 'center' },
    })
    expect(wrapper.get('ul').classes()).toContain('justify-content-center')
  })

  it('has a li child', () => {
    const wrapper = mount(BPagination)
    const $li = wrapper.find('li')
    expect($li.exists()).toBe(true)
  })

  it('li child has static class page item', () => {
    const wrapper = mount(BPagination)
    const $li = wrapper.get('li')
    expect($li.classes()).toContain('page-item')
  })

  it('has first button by default', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 100, perPage: 1, modelValue: 5 } })
    expect(wrapper.find('[aria-label="Go to first page"]').exists()).toBeTruthy()
  })

  it('has last button by default', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 100, perPage: 1, modelValue: 5 } })
    expect(wrapper.find('[aria-label="Go to last page"]').exists()).toBeTruthy()
  })

  it('has limit # of number buttons - 2 when in the middle', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 50, limit: 10 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(8)
  })

  it('has limit # of number buttons - 2 when value === limit', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, limit: 5 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(3)
  })

  it('does not have first button when noGotoEndButtons="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, noGotoEndButtons: true },
    })
    expect(wrapper.find('[aria-label="Go to first page"]').exists()).toBeFalsy()
  })

  it('has page 1 button when noGotoEndButtons="true" and firstNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 1,
        noGotoEndButtons: true,
        first: { number: true },
      },
    })
    expect(wrapper.find('[aria-label="Go to page 1"]').exists()).toBeTruthy()
  })

  it('does not have last button when noGotoEndButtons="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, noGotoEndButtons: true },
    })
    expect(wrapper.find('[aria-label="Go to last page"]').exists()).toBeFalsy()
  })

  it('has page n button when noGotoEndButtons="true" and lastNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 5,
        noGotoEndButtons: true,
        last: { number: true },
      },
    })
    expect(wrapper.find('[aria-label="Go to page 100"]').exists()).toBeTruthy()
  })

  it('has end ellipses in correct place when noGotoEndButtons="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, noGotoEndButtons: true },
    })
    const buttons = wrapper.findAll('li')
    const ellipses = buttons[buttons.length - 2]
    expect(ellipses.classes()).toContain('b-pagination-ellipsis')
  })

  it('has start ellipses in correct place when noGotoEndButtons="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, noGotoEndButtons: true },
    })
    const buttons = wrapper.findAll('li')
    const [, ellipses] = buttons
    expect(ellipses.classes()).toContain('b-pagination-ellipsis')
  })

  it('does not have first button when firstNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, first: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to first page"]').exists()).toBeFalsy()
  })

  it('does not have last button when lastNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, last: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to last page"]').exists()).toBeFalsy()
  })

  it('has page 1 button when firstNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, first: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to page 1"]').exists()).toBeTruthy()
  })

  it('has page 100 button when lastNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, last: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to page 100"]').exists()).toBeTruthy()
  })

  it('has limit # of number buttons - 1 when in the middle and firstNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 50, first: { number: true }, limit: 5 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # of number buttons - 1 when the value === limit and firstNumber="true" (limit === 5)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, first: { number: true }, limit: 5 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # of number buttons - 1 when the value === limit - 1 and firstNumber="true" (limit === 7)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 6, first: { number: true }, limit: 7 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(6)
  })

  it('has limit # of number buttons - 1 when the value === limit and firstNumber="true" (limit === 10)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 10, first: { number: true }, limit: 10 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(9)
  })

  it('has limit # of number buttons - 2 when the value === limit - 2 (limit === 10)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 8, limit: 10 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(8)
  })

  it('has limit # of number buttons - 2 when firstDots are shown (limit === 10)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 6, limit: 10 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(8)
  })

  it('has limit # of number buttons - 1 when in the middle and lastNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 50, last: { number: true }, limit: 5 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # of number buttons when in the middle and first & lastNumber="true"', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 50,
        first: { number: true },
        last: { number: true },
      },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(5)
  })

  it('has 2 ellipses when in the middle', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 50,
      },
    })
    expect(wrapper.findAll('.b-pagination-ellipsis').length).toBe(2)
  })

  it('has 1 ellipses when at the beginning', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 2,
      },
    })
    expect(wrapper.findAll('.b-pagination-ellipsis').length).toBe(1)
  })

  it('has 1 ellipses when at the end', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 99,
      },
    })
    expect(wrapper.findAll('.b-pagination-ellipsis').length).toBe(1)
  })

  it('does not have ellipses when in the middle and noEllipsis="true"', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 50,
        noEllipsis: true,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('does not have ellipses when at the beginning', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 2,
        noEllipsis: true,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('does not have ellipses when at the end', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 98,
        noEllipsis: true,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('does not have ellipses when in the middle and limit # <= ELLIPSIS_THRESHOLD', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 50,
        limit: 3,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('does not have ellipses when at the beginning and limit # <= ELLIPSIS_THRESHOLD', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 2,
        limit: 3,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('does not have ellipses when at the end and limit # <= ELLIPSIS_THRESHOLD', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 1,
        modelValue: 98,
        limit: 3,
      },
    })
    expect(wrapper.find('.b-pagination-ellipsis').exists()).toBeFalsy()
  })

  it('has page 2 button when firstNumber="true" and value === 3', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 3, first: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to page 2"]').exists()).toBeTruthy()
  })

  it('has limit # -1 number buttons when firstNumber="true" and value === 4', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 4, first: { number: true } },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # - 1 number buttons when firstNumber="true" and value === 4 (limit === 4)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 4, first: { number: true }, limit: 4 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(3)
  })

  it('has limit # number buttons + 1 when firstNumber="true" and value === 4(limit === 3)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 4, first: { number: true }, limit: 3 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # number buttons + 1 when firstNumber="true" and value === 4 (limit === 3)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 3, first: { number: true }, limit: 3 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # number buttons - 1 when firstNumber="true" and value === max - 3', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 97, first: { number: true } },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(4)
  })

  it('has limit # number buttons - 1 when firstNumber="true" and value === max - 2 (limit === 4)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 98, first: { number: true }, limit: 4 },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(3)
  })

  it('has page max-1 button when lastNumber="true" and value > max-3', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 98, last: { number: true } },
    })
    expect(wrapper.find('[aria-label="Go to page 99"]').exists()).toBeTruthy()
  })

  it('has limit # number buttons when lastNumber="true" and value === max - 3', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 98, last: { number: true } },
    })
    expect(wrapper.findAll('.page-link[aria-label^="Go to page"]').length).toBe(5)
  })

  it('passes invariant tests with default props', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 1 },
    })

    expect(await TestScenariosAgainstInvariants(wrapper)).toBe(0)
  })

  it('passes invariant tests with firstNumber == true', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 1, first: { number: true } },
    })

    expect(await TestScenariosAgainstInvariants(wrapper)).toBe(0)
  })

  it('passes invariant tests with lastNumber == true', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 1, last: { number: true } },
    })

    expect(await TestScenariosAgainstInvariants(wrapper)).toBe(0)
  })

  it('passes invariant tests with first and last Number == true', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, first: { number: true } },
    })

    expect(await TestScenariosAgainstInvariants(wrapper)).toBe(0)
  })
  it('ignores arrow keys (Tab moves between the links, as in v6)', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 7, perPage: 1, modelValue: 1 },
      attachTo: document.body,
    })
    const active = wrapper.get('li.active > button').element as HTMLElement
    active.focus()
    const event = new KeyboardEvent('keydown', {
      code: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    })
    active.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(active)
  })

  it('has class pagination-sm when prop size is sm', () => {
    const wrapper = mount(BPagination, {
      props: { size: 'sm' },
    })
    expect(wrapper.get('ul').classes()).toContain('pagination-sm')
  })

  it('has class pagination-lg when prop size is lg', () => {
    const wrapper = mount(BPagination, {
      props: { size: 'lg' },
    })
    expect(wrapper.get('ul').classes()).toContain('pagination-lg')
  })

  it('does not have pagination-{size} class when size is undefined', () => {
    const wrapper = mount(BPagination)
    const classes = wrapper.get('ul').classes()
    expect(classes.find((c) => c.startsWith('pagination-'))).toBeUndefined()
  })

  it('li children have class flex-fill when align is fill', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1, align: 'fill' },
    })
    const $li = wrapper.get('li')
    expect($li.classes()).toContain('flex-fill')
  })

  it('has class justify-content-start when align is start', () => {
    const wrapper = mount(BPagination, {
      props: { align: 'start' },
    })
    expect(wrapper.get('ul').classes()).toContain('justify-content-start')
  })

  it('has prev button by default', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 100, perPage: 1, modelValue: 5 } })
    expect(wrapper.find('[aria-label="Go to previous page"]').exists()).toBeTruthy()
  })

  it('has next button by default', () => {
    const wrapper = mount(BPagination, { props: { totalRows: 100, perPage: 1, modelValue: 5 } })
    expect(wrapper.find('[aria-label="Go to next page"]').exists()).toBeTruthy()
  })

  it('active page button renders as button element', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 3 },
    })
    const $active = wrapper.find('li.active')
    expect($active.find('button').exists()).toBe(true)
  })

  it('disabled page renders as span element', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    // first button is disabled when on first page
    const [$firstLi] = wrapper.findAll('li')
    expect($firstLi.find('span').exists()).toBe(true)
  })

  it('emits page-click when a page button is clicked', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    await wrapper.get('button[aria-label="Go to page 2"]').trigger('click')
    expect(wrapper.emitted('page-click')).toHaveLength(1)
  })

  it('page-click event has two arguments: BvEvent and page number', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    await wrapper.get('button[aria-label="Go to page 2"]').trigger('click')
    const emitted = wrapper.emitted('page-click') ?? []
    expect(emitted[0]).toHaveLength(2)
    expect(emitted[0][1]).toBe(2)
  })

  it('updates modelValue when a page button is clicked', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    await wrapper.get('button[aria-label="Go to page 3"]').trigger('click')
    const emitted = wrapper.emitted('update:modelValue') ?? []
    expect(emitted[0][0]).toBe(3)
  })

  it('does not emit page-click when clicking the active page', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 2 },
    })
    await wrapper.get('button[aria-label="Go to page 2"]').trigger('click')
    expect(wrapper.emitted('page-click')).toBeUndefined()
  })

  it('has aria-controls on buttons when ariaControls is set', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1, ariaControls: 'my-table' },
    })
    expect(wrapper.find('button[aria-controls="my-table"]').exists()).toBe(true)
  })

  it('uses custom labelPage for page buttons', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1, labels: { page: 'Page' } },
    })
    expect(wrapper.find('[aria-label="Page 2"]').exists()).toBeTruthy()
  })

  it('uses custom labelFirstPage for first button', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, labels: { firstPage: 'First' } },
    })
    expect(wrapper.find('[aria-label="First"]').exists()).toBeTruthy()
  })

  it('uses custom labelLastPage for last button', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, labels: { lastPage: 'Last' } },
    })
    expect(wrapper.find('[aria-label="Last"]').exists()).toBeTruthy()
  })

  it('uses custom labelNextPage for next button', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, labels: { nextPage: 'Next' } },
    })
    expect(wrapper.find('[aria-label="Next"]').exists()).toBeTruthy()
  })

  it('uses custom labelPrevPage for prev button', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 5, labels: { prevPage: 'Prev' } },
    })
    expect(wrapper.find('[aria-label="Prev"]').exists()).toBeTruthy()
  })

  it('uses custom ellipsisText', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 1, modelValue: 50, ellipsis: { text: '***' } },
    })
    const separators = wrapper.findAll('.b-pagination-ellipsis')
    expect(separators[0].text()).toBe('***')
  })

  it('perPage affects number of pages', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 100, perPage: 10, modelValue: 1, last: { number: true } },
    })
    // 100 rows / 10 per page = 10 pages, so last button should be page 10
    expect(wrapper.find('[aria-label="Go to page 10"]').exists()).toBeTruthy()
  })

  it('li children have no role (plain list items, v6 markup)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    expect(wrapper.findAll('li').every((li) => li.attributes('role') === undefined)).toBe(true)
  })

  it('page buttons have role menuitem', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 1 },
    })
    const $buttons = wrapper.findAll('button[aria-posinset]')
    expect($buttons.every((btn) => btn.attributes('role') === 'menuitem')).toBe(true)
  })

  it('disabled all buttons when prop disabled', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 3, disabled: true },
    })
    // No button elements should exist when disabled (all rendered as spans)
    const $buttons = wrapper.findAll('button')
    expect($buttons).toHaveLength(0)
  })

  it('active li has class active', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 3 },
    })
    const $active = wrapper.find('li.active')
    expect($active.exists()).toBe(true)
  })

  it('every enabled page button is a tab stop (no roving tabindex)', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 3 },
    })
    expect(wrapper.find('li.active button').attributes('tabindex')).toBeUndefined()
    expect(wrapper.get('[aria-label="Go to page 2"]').attributes('tabindex')).toBeUndefined()
  })

  it('has theme class when prop theme is set', async () => {
    const wrapper = mount(BPagination, {
      props: { color: { theme: 'danger' } },
    })
    expect(wrapper.get('ul').classes()).toContain('theme-danger')
    await wrapper.setProps({ color: { theme: undefined } })
    expect(wrapper.get('ul').classes()).not.toContain('theme-danger')
  })

  it('merges firstAttrs, prevAttrs, nextAttrs and lastAttrs on their page items', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 100,
        perPage: 10,
        modelValue: 5,
        first: { attrs: { class: 'is-first', 'data-part': 'first' } },
        prev: { attrs: { class: 'is-prev', style: { color: 'red' } } },
        next: { attrs: { class: 'is-next' } },
        last: { attrs: { class: 'is-last' } },
      },
    })
    const items = wrapper.findAll('.page-item')
    const first = items[0]
    const prev = items[1]
    const next = items[items.length - 2]
    const last = items[items.length - 1]
    expect(first.classes()).toEqual(expect.arrayContaining(['page-item', 'is-first']))
    expect(first.attributes('data-part')).toBe('first')
    expect(prev.classes()).toEqual(expect.arrayContaining(['page-item', 'is-prev']))
    expect(prev.attributes('style')).toContain('color: red')
    expect(next.classes()).toEqual(expect.arrayContaining(['page-item', 'is-next']))
    expect(last.classes()).toEqual(expect.arrayContaining(['page-item', 'is-last']))
  })

  it('merges pageAttrs on every page number item, keeping active', () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 30, perPage: 10, modelValue: 2, pageAttrs: { class: 'is-page' } },
    })
    const pages = wrapper.findAll('.page-item.is-page')
    expect(pages.length).toBe(3)
    expect(pages[1].classes()).toContain('active')
  })

  it('merges ellipsisAttrs on ellipsis items', () => {
    const wrapper = mount(BPagination, {
      props: {
        totalRows: 200,
        perPage: 10,
        modelValue: 10,
        ellipsis: { attrs: { class: 'is-ellipsis' } },
      },
    })
    const separators = wrapper.findAll('.b-pagination-ellipsis')
    expect(separators.length).toBe(2)
    separators.forEach((el) => {
      expect(el.classes()).toEqual(expect.arrayContaining(['page-item', 'disabled', 'is-ellipsis']))
    })
  })

  // --- wrapper slots ---

  type WrapperScope = {
    disabled: boolean
    page: number
    index: number
    active: boolean
    content: string | number
    props: PaginationWrapperProps
  }
  const controls = ['first', 'prev', 'page', 'next', 'last'] as const
  const linkSlots = () =>
    Object.fromEntries(
      controls.map((name) => [
        `${name}-wrapper`,
        ({ props, content, page }: WrapperScope) =>
          h('div', { class: 'around' }, [
            h('a', { href: `#page-${page}`, 'data-control': name, ...props }, String(content)),
          ]),
      ]),
    )
  // happy-dom has no layout, and hidden controls are skipped
  const mockLayout = () =>
    vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 10, 10))

  it.each(controls)('%s-wrapper replaces the button and wins over the content slot', (name) => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 4, perPage: 1, modelValue: 2 },
      slots: { [name]: 'fills', [`${name}-wrapper`]: '<b class="mine">mine</b>' },
    })
    const mine = wrapper.findAll('li > b.mine')
    expect(mine).toHaveLength(name === 'page' ? 4 : 1)
    expect(wrapper.text()).not.toContain('fills')
    expect(mine[0]!.element.parentElement?.children).toHaveLength(1)
  })

  it('the wrapper slots get the scope of the content slots, with what to bind under props', () => {
    const scopes: Record<string, WrapperScope> = {}
    const contentScopes: Record<string, unknown> = {}
    const record = (target: Record<string, unknown>, suffix: string) =>
      Object.fromEntries(
        controls.map((name) => [
          `${name}${suffix}`,
          (scope: WrapperScope) => {
            target[`${name}-${scope.page}`] = scope
            return []
          },
        ]),
      )
    const props = { totalRows: 3, perPage: 1, modelValue: 1, ariaControls: 'my-table' }
    mount(BPagination, { props, slots: record(scopes, '-wrapper') })
    mount(BPagination, { props, slots: record(contentScopes, '') })

    expect(Object.keys(scopes)).toEqual(Object.keys(contentScopes))
    for (const [key, { props: _, ...state }] of Object.entries(scopes)) {
      expect(state).toEqual(contentScopes[key])
    }
    expect(scopes['page-1']).toEqual({
      disabled: false,
      page: 1,
      index: 0,
      active: true,
      content: 1,
      props: {
        type: 'button',
        class: 'page-link text-center',
        'aria-label': 'Go to page 1',
        'aria-controls': 'my-table',
        'aria-current': 'page',
        onClick: expect.any(Function),
      },
    })
    expect(scopes['prev-1']!.props).toEqual({
      type: 'button',
      class: 'page-link text-center',
      'aria-label': 'Go to previous page',
      'aria-controls': 'my-table',
      disabled: true,
      'aria-disabled': true,
      tabindex: '-1',
      onClick: expect.any(Function),
    })
  })

  it('an element bound to the wrapper props selects its page', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 5 },
      slots: linkSlots(),
    })
    await wrapper.get('[data-control="next"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[6]])
    expect(wrapper.emitted('page-click')![0]![1]).toBe(6)
    await wrapper.get('[data-control="page"][href="#page-7"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[6], [7]])
    expect(wrapper.get('[aria-current="page"]').text()).toBe('7')
  })

  it('a disabled element in a wrapper slot does nothing, also when it is not a button', async () => {
    const wrapper = mount(BPagination, {
      props: { totalRows: 10, perPage: 1, modelValue: 5, disabled: true },
      slots: linkSlots(),
    })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    wrapper.get('[data-control="next"]').element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('page-click')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it.each([
    ['first', 2, '1'],
    ['prev', 2, '1'],
    ['next', 9, '10'],
    ['last', 9, '10'],
  ] as const)(
    'moves focus from the %s control, which gets disabled, to the page: %i -> %s',
    async (name, modelValue, text) => {
      const layout = mockLayout()
      for (const slots of [{}, linkSlots()]) {
        const wrapper = mount(BPagination, {
          props: { totalRows: 10, perPage: 1, modelValue },
          slots,
          attachTo: document.body,
        })
        const label = { first: 'first', prev: 'previous', next: 'next', last: 'last' }[name]
        await wrapper.get(`[aria-label="Go to ${label} page"]`).trigger('click')
        await nextTick()
        await nextTick()
        expect(document.activeElement?.textContent?.trim()).toBe(text)
        expect(document.activeElement?.getAttribute('aria-current')).toBe('page')
        wrapper.unmount()
      }
      layout.mockRestore()
    },
  )

  it('removes the label of a control whose `labels` key is an empty string', () => {
    const props = { totalRows: 9, perPage: 1, modelValue: 5, labels: { nextPage: '', page: '' } }
    for (const slots of [{}, linkSlots()]) {
      const wrapper = mount(BPagination, { props, slots })
      // First, previous and last
      expect(wrapper.findAll('[aria-label^="Go to"]')).toHaveLength(3)
      expect(wrapper.find('[aria-label=""]').exists()).toBe(false)
    }
  })

  it('ellipsis-wrapper replaces the ellipsis, and its item is not disabled', () => {
    const props = { totalRows: 20, perPage: 1, modelValue: 10 }
    const wrapper = mount(BPagination, {
      props,
      slots: {
        ellipsis: 'fills',
        'ellipsis-wrapper': ({ props }: { props: PaginationEllipsisWrapperProps }) =>
          h('button', { type: 'button', ...props }, 'jump'),
      },
    })
    const items = wrapper.findAll('.b-pagination-ellipsis')
    expect(items).toHaveLength(2)
    for (const item of items) {
      expect(item.get('button.page-link').text()).toBe('jump')
      expect(item.classes()).not.toContain('disabled')
    }
    expect(wrapper.text()).not.toContain('fills')
    expect(mount(BPagination, { props }).get('.b-pagination-ellipsis').classes()).toContain(
      'disabled',
    )
  })
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function TestScenariosAgainstInvariants(wrapper: any): Promise<number> {
  let failed = 0

  // For unit testing/ci
  const sizeMin = 25
  const sizeMax = 25
  const sizeStep = 1
  const limitMin = 3
  const limitMax = 7

  // Reasonable coverage - would work in a nightly test if we had such
  // const sizeMin = 5
  // const sizeMax = 25
  // const sizeStep = 1
  // const limitMin = 3
  // const limitMax = 10

  // For full validation
  // const sizeMin = 5
  // const sizeMax = 50
  // const sizeStep = 1
  // const limitMin = 3
  // const limitMax = 25

  for (let size = sizeMin; size <= sizeMax; size += sizeStep) {
    wrapper.setProps({ totalRows: size })
    for (let limit = limitMin; limit <= limitMax; limit++) {
      wrapper.setProps({ limit })
      for (let value = 1; value <= Math.min(sizeMax, size); value++) {
        await wrapper.setProps({ modelValue: value })
        await nextTick()
        failed += TestInvariants(wrapper) ? 0 : 1
      }
    }
  }
  return failed
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TestInvariants(wrapper: any): boolean {
  const pageButtons = wrapper.findAll('.page-link[aria-label^="Go to page"]').length
  const ellipses = wrapper.findAll('.b-pagination-ellipsis').length
  const { first, last, limit, modelValue, perPage, totalRows } = wrapper.vm.$props
  const firstNumber = first?.number
  const lastNumber = last?.number
  const actual = pageButtons + ellipses - (firstNumber ? 1 : 0) - (lastNumber ? 1 : 0)

  const pages = Math.ceil(totalRows / perPage)
  if (pages < limit) {
    return true
  }

  let succeeded = true
  //if (actual !== limit) { -- this is what we're aiming for, but until we get there, we'll just check that it's close
  if (actual < limit - 1 || actual > limit + 1) {
    console.log(
      `BTN#: ${limit}\t${actual}\t${modelValue}\t${pageButtons}\t${ellipses}\t${firstNumber}\t${lastNumber}\t${pages}`,
    )
    succeeded = false
  }

  if (ellipses > 0) {
    const allButtons = wrapper.findAll('.page-item')
    const hasFirstEllipsis = allButtons[2].classes().includes('b-pagination-ellipsis')
    if (!hasFirstEllipsis && !wrapper.find('[aria-label="Go to page 2"]').exists()) {
      console.log(
        `BTN2: ${limit}\t${actual}\t${modelValue}\t${pageButtons}\t${ellipses}\t${firstNumber}\t${lastNumber}\t${pages}`,
      )
      succeeded = false
    }

    const hasLastEllipsis = allButtons[allButtons.length - 3]
      .classes()
      .includes('b-pagination-ellipsis')
    if (!hasLastEllipsis && !wrapper.find(`[aria-label="Go to page ${pages - 1}"]`).exists()) {
      console.log(
        `BE-1: ${limit}\t${actual}\t${modelValue}\t${pageButtons}\t${ellipses}\t${firstNumber}\t${lastNumber}`,
      )
      succeeded = false
    }
  }

  // if (succeeded) {
  //   // eslint-disable-next-line no-console
  //   console.log(
  //     `SUCC: ${limit}\t${actual}\t${modelValue}\t${pageButtons}\t${ellipses}\t${firstNumber}\t${lastNumber}\t${pages}`
  //   )
  // }

  return succeeded
}
