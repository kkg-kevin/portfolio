import { useLocation } from 'react-router'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { DeveloperTerminal, DeveloperTerminalProvider } from './DeveloperTerminal'

function CurrentLocation() {
  const { pathname, hash } = useLocation()
  return <output aria-label="Current location">{`${pathname}${hash}`}</output>
}

describe('DeveloperTerminal', () => {
  it('shows a typing prompt and blinking cursor when opened', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(
      <DeveloperTerminalProvider>
        <DeveloperTerminal />
      </DeveloperTerminalProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Open developer terminal' }))

    expect(screen.getByRole('textbox', { name: 'Terminal command' })).toHaveAttribute(
      'placeholder',
      'Type a command, e.g. help',
    )
    expect(container.querySelector('.terminal-cursor')).toBeInTheDocument()
  })

  it('keeps the open terminal available while switching between themes', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <DeveloperTerminalProvider>
        <DeveloperTerminal />
      </DeveloperTerminalProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Open developer terminal' }))
    const dialog = screen.getByRole('dialog', { name: 'Developer terminal' })
    const input = within(dialog).getByRole('textbox', { name: 'Terminal command' })

    await user.type(input, 'theme light{Enter}')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(dialog).toBeInTheDocument()

    await user.type(input, 'theme dark{Enter}')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(dialog).toBeInTheDocument()
  })

  it('shows help as a readable, grouped command list', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <DeveloperTerminalProvider>
        <DeveloperTerminal />
      </DeveloperTerminalProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Open developer terminal' }))
    const dialog = screen.getByRole('dialog', { name: 'Developer terminal' })
    const input = within(dialog).getByRole('textbox', { name: 'Terminal command' })
    await user.type(input, 'help{Enter}')

    expect(within(dialog).getByText((_, element) => element?.tagName === 'PRE' && Boolean(element.textContent?.includes('PORTFOLIO')))).toHaveTextContent('project <name>')
    expect(within(dialog).getByText((_, element) => element?.tagName === 'PRE' && Boolean(element.textContent?.includes('PORTFOLIO')))).toHaveTextContent('theme [dark|light]')
  })

  it('navigates to a section using go <section>', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <DeveloperTerminalProvider>
        <>
          <DeveloperTerminal />
          <CurrentLocation />
        </>
      </DeveloperTerminalProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Open developer terminal' }))
    const dialog = screen.getByRole('dialog', { name: 'Developer terminal' })
    await user.type(within(dialog).getByRole('textbox', { name: 'Terminal command' }), 'go skills{Enter}')

    expect(screen.getByLabelText('Current location')).toHaveTextContent('/#skills')
  })

  it('shares command output between the embedded and persistent terminals', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <DeveloperTerminalProvider>
        <>
          <DeveloperTerminal variant="inline" />
          <DeveloperTerminal />
        </>
      </DeveloperTerminalProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'skills' }))
    await user.click(screen.getByRole('button', { name: 'Open developer terminal' }))

    const dialog = screen.getByRole('dialog', { name: 'Developer terminal' })
    expect(within(dialog).getByText(/Frontend: React, JavaScript/)).toBeInTheDocument()
  })

  it('traps keyboard focus in the terminal dialog and restores it when closed', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <DeveloperTerminalProvider>
        <DeveloperTerminal />
      </DeveloperTerminalProvider>,
    )
    const launcher = screen.getByRole('button', { name: 'Open developer terminal' })
    await user.click(launcher)

    const dialog = screen.getByRole('dialog', { name: 'Developer terminal' })
    const input = within(dialog).getByRole('textbox', { name: 'Terminal command' })
    const close = within(dialog).getByRole('button', { name: 'Close terminal' })
    await waitFor(() => expect(input).toHaveFocus())

    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(input).toHaveFocus()
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Developer terminal' })).not.toBeInTheDocument()
    await waitFor(() => expect(launcher).toHaveFocus())
  })
})
