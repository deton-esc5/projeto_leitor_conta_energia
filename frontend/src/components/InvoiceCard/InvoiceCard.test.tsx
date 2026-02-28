import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InvoiceCard } from './InvoiceCard';
import React from 'react';
import { ThemeProvider } from 'styled-components';

import { theme } from '../../styles/theme';

const mockData = {
    numero_cliente: '7204076116',
    mes_referencia: 'JAN/2024',
    energia_eletrica_qtde: 50,
    energia_eletrica_valor: 47.75,
    energia_sceee_qtde: 456,
    energia_sceee_valor: 232.42,
    energia_compensada_gd_qtde: 456,
    energia_compensada_gd_valor: -222.22,
    contrib_ilum_publica_municipal: 49.43,
    consumo_energia_eletrica_kwh: 506,
    valor_total_sem_gd: 329.6,
    restituicao_pagamento: 0
};

const renderWithTheme = (ui: React.ReactElement) => {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};

describe('InvoiceCard', () => {
    it('renders basic invoice data correctly', () => {
        renderWithTheme(
            <InvoiceCard
                data={mockData}
                onConfirm={vi.fn()}
                onReset={vi.fn()}
                isLoading={false}
            />
        );

        expect(screen.getByText('7204076116')).toBeInTheDocument();
        expect(screen.getByText('JAN/2024')).toBeInTheDocument();
    });

    it('calculates total correctly without restitution', () => {
        renderWithTheme(
            <InvoiceCard
                data={mockData}
                onConfirm={vi.fn()}
                onReset={vi.fn()}
                isLoading={false}
            />
        );

        // Calculation: 329.6 (sem GD) + (-222.22 compensada) = 107.38
        expect(screen.getByText(/107,38/)).toBeInTheDocument();
    });

    it('calculates total correctly with positive restitution', () => {
        const dataWithRestituicao = {
            ...mockData,
            restituicao_pagamento: 50.00
        };

        renderWithTheme(
            <InvoiceCard
                data={dataWithRestituicao}
                onConfirm={vi.fn()}
                onReset={vi.fn()}
                isLoading={false}
            />
        );

        // Calculation: 329.6 + (-222.22) - 50.00 = 57.38
        expect(screen.getByText(/57,38/)).toBeInTheDocument();
        expect(screen.getAllByText(/Restituição de Pagamento/)[0]).toBeInTheDocument();
    });

    it('ignores negative restitution in calculation and hide its row', () => {
        const dataWithNegativeRestituicao = {
            ...mockData,
            restituicao_pagamento: -10.00
        };

        renderWithTheme(
            <InvoiceCard
                data={dataWithNegativeRestituicao}
                onConfirm={vi.fn()}
                onReset={vi.fn()}
                isLoading={false}
            />
        );

        // Calculation should ignore negative restitution: 329.6 + (-222.22) = 107.38
        expect(screen.getByText(/107,38/)).toBeInTheDocument();
        expect(screen.queryByText(/Restituição de Pagamento/)).not.toBeInTheDocument();
    });
});
