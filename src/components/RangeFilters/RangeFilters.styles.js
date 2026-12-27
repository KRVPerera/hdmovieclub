import styled from 'styled-components'

export const Wrapper = styled.div`
  width: 100%;
  padding: 6px 20px;
  white-space: normal;
`

// The folded state: matches the genre pills above it
export const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;

  .range-chip {
    font-size: 0.85rem;
    color: var(--clr-50);
    background-color: var(--clr-800);
  }

  /* MUI's own hover/focus grey makes the light text unreadable */
  .range-chip:hover,
  .range-chip:focus {
    background-color: var(--clr-900);
  }

  .range-chip:focus-visible {
    outline: 2px solid var(--white);
  }

  .range-chip .MuiChip-labelSmall {
    padding: 0 9px;
  }

  .range-chip.range-chip-active,
  .range-chip.range-chip-active:hover,
  .range-chip.range-chip-active:focus {
    background-color: var(--blue);
    color: var(--white);
    font-weight: 600;
  }
`

export const Panel = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 48px;
  padding: 8px 12px 0;
`

// One slider with its label; two sit side by side, stacking on narrow screens
export const Field = styled.div`
  flex: 1 1 260px;
  max-width: 560px;

  .range-label {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    color: var(--clr-50);
    font-size: 0.95rem;
  }

  .range-value {
    font-weight: 600;
  }

  .range-reset {
    margin-left: 8px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--clr-100);
    font-size: 0.85rem;
    text-decoration: underline;
    cursor: pointer;
  }

  .range-note {
    margin: 0;
    color: var(--clr-200);
    font-size: 0.8rem;
  }

  .MuiSlider-root {
    color: var(--blue);
    padding: 10px 0;
  }

  .MuiSlider-root.Mui-disabled {
    color: var(--clr-400);
  }

  .MuiSlider-markLabel {
    top: 24px; /* MUI moves these down on touch screens, into the content below */
    color: var(--clr-100);
    font-size: 0.75rem;
  }

  .MuiSlider-markLabelActive {
    color: var(--clr-50);
  }
`
