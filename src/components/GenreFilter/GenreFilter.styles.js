import styled from 'styled-components'

// Full window width with compact pills, so a whole genre list fits on one line on
// desktop screens; on narrow screens it still wraps rather than hiding genres.
export const Wrapper = styled.div`
  width: 100%;
  margin: 0 auto;
  padding: 12px 20px 0;
  scroll-margin-top: 8px;
`

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;

  .genre-filter-chip {
    font-size: 0.85rem;
    color: var(--clr-50);
    background-color: var(--clr-700);
  }

  .genre-filter-chip .MuiChip-labelSmall {
    padding: 0 9px;
  }

  .genre-filter-chip.chip-selected {
    background-color: var(--blue);
    color: var(--white);
    font-weight: 600;
  }
`
