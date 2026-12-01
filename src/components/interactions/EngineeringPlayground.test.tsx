import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { EngineeringPlayground } from './EngineeringPlayground'

describe('EngineeringPlayground', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('switches architecture and data exploration to the selected project', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    }))
    const user = userEvent.setup()
    renderWithProviders(<EngineeringPlayground />)

    await user.selectOptions(screen.getByLabelText('Explore project'), 'campus-information-chatbot')
    await user.click(screen.getByRole('tab', { name: 'Database Explorer' }))
    expect(screen.getByText('Knowledge base')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Architecture Flow' }))
    expect(screen.getByText('Retrieval')).toBeInTheDocument()
    expect(screen.getByText(/Documented architecture for Campus Information Chatbot/)).toBeInTheDocument()
  })

  it('labels generated API examples as simulated portfolio data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    }))
    const user = userEvent.setup()
    renderWithProviders(<EngineeringPlayground />)

    await user.selectOptions(screen.getByLabelText('Explore project'), 'mentorlink')
    expect(screen.getByText(/Simulated response, generated from this portfolio's project data/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'GET /portfolio/projects/mentorlink/architecture' })).toBeInTheDocument()
  })
})
