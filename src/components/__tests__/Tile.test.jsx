import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Tile from '../Tile'

describe('Tile Component', () => {
    const mockTile = {
        id: 1,
        emoji: '🐶',
        matched: false,
        isEmpty: false,
        x: 0,
        y: 0
    }

    const mockOnClick = vi.fn()

    beforeEach(() => {
        mockOnClick.mockClear()
    })

    it('renders tile with emoji', () => {
        render(<Tile tile={mockTile} onClick={mockOnClick} />)
        expect(screen.getByText('🐶')).toBeInTheDocument()
    })

    it('calls onClick when clicked', () => {
        render(<Tile tile={mockTile} onClick={mockOnClick} />)
        fireEvent.click(screen.getByRole('button'))
        expect(mockOnClick).toHaveBeenCalledTimes(1)
    })

    it('renders empty tile correctly', () => {
        const emptyTile = { ...mockTile, isEmpty: true, emoji: null }
        const { container } = render(<Tile tile={emptyTile} onClick={mockOnClick} />)
        const emptyDiv = container.querySelector('.tile.empty')
        expect(emptyDiv).toBeInTheDocument()
        expect(emptyDiv).toHaveClass('empty')
    })

    it('does not render empty tile as button', () => {
        const emptyTile = { ...mockTile, isEmpty: true, emoji: null }
        render(<Tile tile={emptyTile} onClick={mockOnClick} />)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('applies selected class when isSelected is true', () => {
        render(<Tile tile={mockTile} onClick={mockOnClick} isSelected={true} />)
        expect(screen.getByRole('button')).toHaveClass('selected')
    })

    it('applies highlight class when highlight is true', () => {
        render(<Tile tile={mockTile} onClick={mockOnClick} highlight={true} />)
        expect(screen.getByRole('button')).toHaveClass('hint')
    })

    it('is disabled when tile is matched', () => {
        const matchedTile = { ...mockTile, matched: true }
        render(<Tile tile={matchedTile} onClick={mockOnClick} />)
        expect(screen.getByRole('button')).toBeDisabled()
    })
})
