import { createGlobalStyle } from 'styled-components';

export const theme = {
    colors: {
        primary: '#1890ff',
        secondary: '#001529',
        background: '#0a192f',
        surface: '#112240',
        text: '#ccd6f6',
        textSecondary: '#8892b0',
        accent: '#64ffda',
        error: '#ff4d4f',
        success: '#52c41a',
        border: '#233554',
    },
    shadows: {
        soft: '0 10px 30px -15px rgba(2, 12, 27, 0.7)',
    },
    fonts: {
        main: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    }
};

export const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    background-color: ${theme.colors.background};
    color: ${theme.colors.text};
    font-family: ${theme.fonts.main};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    min-height: 100vh;
  }

  h1, h2, h3, h4, h5, h6 {
    color: #fff;
  }

  /* Custom Scrollbar */
  ::-webkit-scrollbar {
    width: 10px;
  }
  ::-webkit-scrollbar-track {
    background: ${theme.colors.background};
  }
  ::-webkit-scrollbar-thumb {
    background: ${theme.colors.border};
    border-radius: 5px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: ${theme.colors.textSecondary};
  }
`;
