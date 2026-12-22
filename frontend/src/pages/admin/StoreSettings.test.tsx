import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '../../test-utils'

const apiMock = vi.hoisted(() => vi.fn())

vi.mock('../../lib/api', async (importOriginal) => ({
  ...await importOriginal<typeof import('../../lib/api')>(),
  api: apiMock,
}))

import StoreSettings from './StoreSettings'

describe('StoreSettings maintenance control', () => {
  beforeEach(() => {
    apiMock.mockReset()
    apiMock.mockImplementation((_path, options) => Promise.resolve(
      options?.method === 'PATCH' ? { maintenance_mode: true } : { maintenance_mode: false },
    ))
  })

  it('locks the site immediately and changes the control to unlock', async () => {
    renderAt(<StoreSettings />)
    fireEvent.click(await screen.findByRole('button', { name: 'Lock website' }))

    expect(apiMock).toHaveBeenCalledWith('/admin/settings/', {
      method: 'PATCH',
      body: { maintenance_mode: true },
    })
    expect(await screen.findByRole('button', { name: 'Unlock website' })).toBeTruthy()
  })

  it('does not send a stale maintenance flag when saving other settings', async () => {
    renderAt(<StoreSettings />)
    fireEvent.change(await screen.findByLabelText('Store name'), { target: { value: 'Updated Ella' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save settings' }))

    await waitFor(() => {
      const saveCall = apiMock.mock.calls.find(([, options]) => options?.method === 'PATCH')
      expect(saveCall).toBeTruthy()
      expect(saveCall?.[1].body).not.toHaveProperty('maintenance_mode')
    })
  })
})
