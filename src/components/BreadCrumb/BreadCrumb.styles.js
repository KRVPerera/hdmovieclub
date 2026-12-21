import styled from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 5px 0;
  background: var(--clr-700);
  color: var(--clr-50);

  .MuiBreadcrumbs-root,
  .MuiBreadcrumbs-separator,
  .MuiTypography-colorTextPrimary,
  a {
    color: var(--clr-50);
  }
`