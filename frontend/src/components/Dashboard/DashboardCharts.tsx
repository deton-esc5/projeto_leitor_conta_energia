import React from 'react';
import styled from 'styled-components';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ChartContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  height: 400px;
  border: 1px solid ${props => props.theme.colors.border};
`;

const Title = styled.h3`
  margin-bottom: 20px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

interface Props {
    data: any[];
}

const monthMap: { [key: string]: number } = {
    'JAN': 0, 'FEV': 1, 'MAR': 2, 'ABR': 3, 'MAI': 4, 'JUN': 5,
    'JUL': 6, 'AGO': 7, 'SET': 8, 'OUT': 9, 'NOV': 10, 'DEZ': 11
};

export const DashboardCharts: React.FC<Props> = ({ data }) => {
    // Sort data chronologically (left to right)
    const sortedData = React.useMemo(() => {
        if (!data) return [];
        const sorted = [...data].sort((a, b) => {
            const [monthA, yearA] = (a.mes_referencia || '').split('/');
            const [monthB, yearB] = (b.mes_referencia || '').split('/');

            if (yearA !== yearB) {
                return parseInt(yearA) - parseInt(yearB);
            }

            const mindexA = monthMap[monthA.toUpperCase()] ?? 0;
            const mindexB = monthMap[monthB.toUpperCase()] ?? 0;
            return mindexA - mindexB;
        });

        // Return only the last 12 months with absolute values for economy display
        return sorted.slice(-12).map((item: any) => ({
            ...item,
            economia_visual: Math.abs(item.energia_compensada_gd_valor || 0)
        }));
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <ChartContainer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Title style={{ margin: 0, opacity: 0.5 }}>Sem dados disponíveis para exibição.</Title>
            </ChartContainer>
        );
    }

    return (
        <>
            <ChartContainer>
                <Title>Consumo (Kwh) vs Valor Total (R$)</Title>
                <ResponsiveContainer width="100%" height="90%">
                    <BarChart data={sortedData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#233554" vertical={false} />
                        <XAxis dataKey="mes_referencia" stroke="#8892b0" />
                        <YAxis stroke="#8892b0" />
                        <Tooltip
                            contentStyle={{ background: '#112240', border: '1px solid #233554', borderRadius: '8px' }}
                            itemStyle={{ color: '#ccd6f6' }}
                        />
                        <Legend />
                        <Bar name="Consumo (Kwh)" dataKey="consumo_energia_eletrica_kwh" fill="#1890ff" radius={[4, 4, 0, 0]} />
                        <Bar name="Valor (R$)" dataKey="valor_total_sem_gd" fill="#64ffda" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </ChartContainer>

            <ChartContainer>
                <Title>Economia GD (R$)</Title>
                <ResponsiveContainer width="100%" height="90%">
                    <LineChart data={sortedData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#233554" vertical={false} />
                        <XAxis dataKey="mes_referencia" stroke="#8892b0" />
                        <YAxis stroke="#8892b0" />
                        <Tooltip
                            contentStyle={{ background: '#112240', border: '1px solid #233554', borderRadius: '8px' }}
                        />
                        <Legend />
                        <Line
                            name="Economia (R$)"
                            type="monotone"
                            dataKey="economia_visual"
                            stroke="#52c41a"
                            strokeWidth={3}
                            dot={{ r: 6, fill: '#52c41a', strokeWidth: 2, stroke: '#112240' }}
                            activeDot={{ r: 8 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </ChartContainer>
        </>
    );
};
