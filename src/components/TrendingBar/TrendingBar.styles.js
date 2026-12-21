import styled from 'styled-components'

export const Wrapper = styled.div`
  overflow: hidden;
  //display: flex;
  white-space: nowrap;
  position: relative;
  max-width: 100%;
  margin: 0;
  padding: 0;
  
`;

export const Content = styled.div`
  margin: 0;
  //background-color: #61dafb;
  background-color: var(--clr-600);

  .TrendBarFab {
    padding: 10px;
  }

  .TrendBarFabLeft {
    top: 30px;
    left: 20px;
    margin-right: 20px;
    position: absolute;
    z-index: 99999;
  }
`;

export const SlideBar = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
  overscroll-behavior-x: contain;

  /* Scrollable, but without visible scrollbars */
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
  //background-color: #61dafb;
  display: flex;
`;

export const Title = styled.h3`
  width: 100%;
  align-content: center;
          background-color: var(--clr-800);
          margin: 0;
          text-align: center;
          color: var(--clr-50);
    `
;

export const FilterArea = styled.div`
  padding-bottom: 10px;
  white-space: normal;
`;

export const NoShows = styled.p`
  margin: 0;
  padding: 0 20px 14px;
  text-align: center;
  color: var(--clr-50);
`;

// Positions the scroll arrow over the poster strip
export const BarArea = styled.div`
  position: relative;

  .TrendBarFabLeft {
    top: 12px;
  }
`;
