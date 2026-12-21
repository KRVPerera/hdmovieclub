import styled from 'styled-components'

export const Wrapper = styled.div`
  max-width: var(--maxWidth);
  margin: 0 auto;
  padding: 16px 20px 0;
  scroll-margin-top: 8px;
`

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  .genre-filter-chip {
    font-size: 0.95rem;
    color: var(--clr-50);
    background-color: var(--clr-700);
  }

  .genre-filter-chip.chip-selected {
    background-color: var(--blue);
    color: var(--white);
    font-weight: 600;
  }
`
