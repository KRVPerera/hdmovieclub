import styled from 'styled-components';

export const Image = styled.img`
  width: 100%;
  height: auto;
  /* Posters are 2:3; reserving the space keeps the page height stable while
     images load, which scroll restoring on Back relies on */
  aspect-ratio: 2 / 3;
  display: block;
  max-width: 720px;
  transition: all 0.3s;
  object-fit: cover;
  border-radius: 20px;
  animation: animateThumb 0.5s;
  
  :hover {
    opacity: 0.8;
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

export const Wrapper = styled.div`
  //display: flex;
  //margin: 0 auto;
`;