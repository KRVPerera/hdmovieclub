import styled from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 48px;
  width: 100%;
  padding: 8px 32px 4px;
  white-space: normal;
`

// One slider with its label; two sit side by side, stacking on narrow screens
export const Field = styled.div`
  flex: 1 1 320px;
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
    color: var(--clr-100);
    font-size: 0.75rem;
  }

  .MuiSlider-markLabelActive {
    color: var(--clr-50);
  }
`
