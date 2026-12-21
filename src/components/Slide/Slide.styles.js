import styled from 'styled-components';

export const Wrapper = styled.div`
  position: relative;
  flex: 0 0 auto;
  width: 150px;
  overflow: hidden;
  border-radius: 5px;

  a {
    display: block;
    color: inherit;
    text-decoration: none;
  }
`;

export const Image = styled.img`
  width: 100%;
  height: auto;
  min-width: 150px;
  border: 1px solid var(--clr-900);
  transition: opacity 0.3s, transform 0.3s;
  border-radius: 5px;
  animation: animateThumb 0.5s;
  display: block;

  ${Wrapper}:hover & {
    opacity: 0.85;
    transform: scale(1.04);
  }

  @keyframes animateThumb {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

// Series name, revealed on hover
export const Caption = styled.span`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 24px 8px 8px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0));
  color: var(--white);
  font-size: 0.95rem;
  line-height: 1.2;
  text-align: center;
  white-space: normal;
  pointer-events: none;

  /* Clamp long names to two lines */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.2s, transform 0.2s;

  ${Wrapper}:hover &, ${Wrapper}:focus-within & {
    opacity: 1;
    transform: translateY(0);
  }
`;
