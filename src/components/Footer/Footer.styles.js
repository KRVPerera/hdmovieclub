import styled from 'styled-components';

export const Wrapper = styled.div`
  background: var(--clr-900);
  padding: 0px;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1030;
`;

export const Content = styled.div`
  text-align: center;
  padding-top: 10px;
  margin: 0 auto;
  color: var(--clr-50);

  a {
    color: var(--clr-100);
  }

  a:hover {
    color: var(--white);
  }
  `;

