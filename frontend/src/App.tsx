import React from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { theme, GlobalStyle } from './styles/theme';
import { UploadArea } from './components/Upload/UploadArea';
import { InvoiceCard } from './components/InvoiceCard/InvoiceCard';
import { DashboardCharts } from './components/Dashboard/DashboardCharts';
import { InvoiceProvider, useInvoice } from './contexts/InvoiceContext';
import { Layout, Typography, Space, ConfigProvider, theme as antdTheme } from 'antd';
import { Zap } from 'lucide-react';

const { Header, Content } = Layout;
const { Title } = Typography;

const Sidebar = styled.aside`
  width: 280px;
  background: ${props => props.theme.colors.secondary};
  padding: 24px;
  height: 100vh;
  position: fixed;
  border-right: 1px solid ${props => props.theme.colors.border};
`;

const MainContent = styled(Content)`
  margin-left: 280px;
  padding: 40px;
  max-width: 1200px;
`;

const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 40px;
  color: ${props => props.theme.colors.primary};
  
  span {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
  }
`;

const Dashboard: React.FC = () => {
    const {
        extractedData,
        stats,
        loading,
        uploadInvoice,
        confirmInvoice,
        resetExtractedData
    } = useInvoice();

    return (
        <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
            <Sidebar>
                <LogoWrapper>
                    <Zap size={32} fill="currentColor" />
                    <span>EnergyAI</span>
                </LogoWrapper>

                <Space direction="vertical" style={{ width: '100%' }}>
                    <Title level={5} style={{ color: theme.colors.textSecondary }}>AÇÕES</Title>
                    <UploadArea
                        onUploadSuccess={uploadInvoice}
                        isLoading={loading}
                    />
                </Space>
            </Sidebar>

            <MainContent>
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <header>
                        <Title level={2}>Dashboard de Consumo</Title>
                        <Typography.Text type="secondary">
                            Visualize e gerencie suas faturas de energia com IA.
                        </Typography.Text>
                    </header>

                    {extractedData && (
                        <InvoiceCard
                            data={extractedData}
                            onConfirm={confirmInvoice}
                            onReset={resetExtractedData}
                            isLoading={loading}
                        />
                    )}

                    {!loading && !extractedData && (
                        <DashboardCharts data={stats} />
                    )}
                </Space>
            </MainContent>
        </Layout>
    );
};

const App: React.FC = () => {
    return (
        <ConfigProvider theme={{ algorithm: antdTheme.darkAlgorithm }}>
            <ThemeProvider theme={theme}>
                <GlobalStyle />
                <InvoiceProvider>
                    <Dashboard />
                </InvoiceProvider>
            </ThemeProvider>
        </ConfigProvider>
    );
};

export default App;
