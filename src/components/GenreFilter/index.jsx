import React, {forwardRef} from 'react'
import PropTypes from 'prop-types'
import Chip from '@material-ui/core/Chip'

import {Wrapper, Row} from './GenreFilter.styles'

/**
 * A row of genre pills. Clicking one adds it to the filter (movies must have every
 * selected genre); clicking a selected one removes it; "All" clears the filter.
 */
const GenreFilter = forwardRef(({genres, selected, onToggle, onClear, label = 'Filter by genre'}, ref) => {
    if (!genres.length) return null
    const noneSelected = selected.length === 0
    return (
        <Wrapper ref={ref}>
            <Row role="group" aria-label={label}>
                <Chip
                    label="All"
                    clickable
                    size="small"
                    aria-pressed={noneSelected}
                    className={`genre-filter-chip${noneSelected ? ' chip-selected' : ''}`}
                    onClick={onClear}
                />
                {genres.map(genre => {
                    const isSelected = selected.includes(String(genre.id))
                    return (
                        <Chip
                            key={genre.id}
                            label={genre.name}
                            clickable
                            size="small"
                            aria-pressed={isSelected}
                            className={`genre-filter-chip${isSelected ? ' chip-selected' : ''}`}
                            onClick={() => onToggle(genre.id)}
                        />
                    )
                })}
            </Row>
        </Wrapper>
    )
})

GenreFilter.displayName = 'GenreFilter'

GenreFilter.propTypes = {
    genres: PropTypes.array.isRequired,
    selected: PropTypes.arrayOf(PropTypes.string).isRequired,
    onToggle: PropTypes.func.isRequired,
    onClear: PropTypes.func.isRequired,
    label: PropTypes.string,
}

export default GenreFilter
