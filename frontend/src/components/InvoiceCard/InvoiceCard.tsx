import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Card, Button, Divider, Space } from 'antd';
import { Check, RotateCcw } from 'lucide-react';

const StyledCard = styled(Card)`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  color: ${props => props.theme.colors.text};
  
  .ant-card-head-title { color: #fff; }
`;

const DataRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  
  label { color: ${props => props.theme.colors.textSecondary}; }
  span { font-weight: 600; color: ${props => props.theme.colors.accent}; }
`;

const ValueSpan = styled.span`
  color: ${props => props.theme.colors.primary} !important;
`;

const CalculationBox = styled.div`
  background: rgba(100, 255, 218, 0.05);
  border: 1px solid rgba(100, 255, 218, 0.2);
  border-radius: 8px;
  padding: 16px;
  margin-top: 20px;
  
  h4 {
    color: ${props => props.theme.colors.primary};
    margin-top: 0;
    margin-bottom: 12px;
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
`;

interface Props {
    data: any;
    onConfirm: () => void;
    onReset: () => void;
    isLoading: boolean;
}

export const InvoiceCard: React.FC<Props> = ({ data, onConfirm, onReset, isLoading }) => {
    if (!data) return null;

    const formatCurrency = (val: any) => {
        const num = typeof val === 'string' ? parseFloat(val.replace(',', '.')) : val;
        return (num || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <StyledCard title="Conferência de Dados Extraídos">
                <DataRow>
                    <label>Nº do Cliente:</label>
                    <span>{data.numero_cliente}</span>
                </DataRow>
                <DataRow>
                    <label>Mês de Referência:</label>
                    <span>{data.mes_referencia}</span>
                </DataRow>

                <Divider style={{ borderColor: '#233554', margin: '12px 0' }} orientation="left" plain>
                    <span style={{ fontSize: '12px', color: '#8892b0' }}>Detalhamento da Fatura</span>
                </Divider>

                <DataRow>
                    <label>Energia Elétrica:</label>
                    <span>{data.energia_eletrica_qtde} kWh / R$ {formatCurrency(data.energia_eletrica_valor)}</span>
                </DataRow>
                <DataRow>
                    <label>Energia SCEE s/ ICMS:</label>
                    <span>{data.energia_sceee_qtde} kWh / R$ {formatCurrency(data.energia_sceee_valor)}</span>
                </DataRow>
                <DataRow>
                    <label>Energia compensada GD I:</label>
                    <span>{data.energia_compensada_gd_qtde} kWh / R$ {formatCurrency(data.energia_compensada_gd_valor)}</span>
                </DataRow>
                <DataRow>
                    <label>Contrib Ilum Publica Municipal:</label>
                    <span>R$ {formatCurrency(data.contrib_ilum_publica_municipal)}</span>
                </DataRow>
                {Math.abs(data.restituicao_pagamento || 0) > 0 && (
                    <DataRow>
                        <label>Restituição de Pagamento:</label>
                        <span>R$ {formatCurrency(data.restituicao_pagamento || 0)}</span>
                    </DataRow>
                )}

                <CalculationBox>
                    <h4>📜 Regras de Cálculo</h4>
                    <div style={{ fontSize: '12px', color: '#8892b0', marginBottom: 16 }}>
                        <p style={{ marginBottom: 8 }}>
                            ● <strong>Consumo de Energia Elétrica (kWh):</strong> Somatório de 'Energia Elétrica' + 'Energia SCEEE s/ICMS'.
                        </p>
                        <p style={{ marginBottom: 8 }}>
                            ● <strong>Energia Compensada (kWh):</strong> Corresponde diretamente à 'Energia Compensada GD I'.
                        </p>
                        <p style={{ marginBottom: 8 }}>
                            ● <strong>Valor Total sem GD (R$):</strong> Somatório de 'Energia Elétrica' + 'Energia SCEE' + 'Contrib Ilum Pública'.
                        </p>
                        <p style={{ marginBottom: 0 }}>
                            ● <strong>Economia GD (R$):</strong> Corresponde ao valor de 'Energia compensada GD I'.
                        </p>
                    </div>

                    <Divider style={{ borderColor: 'rgba(100, 255, 218, 0.1)', margin: '12px 0' }} />

                    <DataRow style={{ marginBottom: 8 }}>
                        <label>Consumo de Energia Elétrica:</label>
                        <ValueSpan>{data.consumo_energia_eletrica_kwh || 0} kWh</ValueSpan>
                    </DataRow>
                    <DataRow style={{ marginBottom: 8 }}>
                        <label>Energia Compensada:</label>
                        <ValueSpan>{data.energia_compensada_gd_qtde || 0} kWh</ValueSpan>
                    </DataRow>
                    <DataRow style={{ marginBottom: 8 }}>
                        <label>Valor Total (Sem GD):</label>
                        <ValueSpan>R$ {formatCurrency(data.valor_total_sem_gd)}</ValueSpan>
                    </DataRow>
                    <DataRow style={{ marginBottom: 8 }}>
                        <label>Economia GD:</label>
                        <span style={{ color: '#52c41a', fontSize: '1.2em' }}>
                            R$ {formatCurrency(Math.abs(data.energia_compensada_gd_valor || 0))}
                        </span>
                    </DataRow>
                    {Math.abs(data.restituicao_pagamento || 0) > 0 && (
                        <DataRow>
                            <label>Restituição de Pagamento:</label>
                            <span style={{ color: '#52c41a', fontSize: '1.2em' }}>R$ {formatCurrency(Math.abs(data.restituicao_pagamento || 0))}</span>
                        </DataRow>
                    )}
                    <DataRow style={{ marginBottom: 0 }}>
                        <label style={{ fontWeight: 'bold' }}>Total da Fatura:</label>
                        <span style={{ fontSize: '1.2em', fontWeight: 'bold' }}>
                            R$ {formatCurrency(
                                (data.valor_total_sem_gd || 0) -
                                Math.abs(data.energia_compensada_gd_valor || 0) -
                                (Math.abs(data.restituicao_pagamento || 0))
                            )}
                        </span>
                    </DataRow>
                </CalculationBox>

                <Space style={{ width: '100%', justifyContent: 'flex-end', marginTop: 24 }}>
                    <Button icon={<RotateCcw size={16} />} onClick={onReset} disabled={isLoading}>
                        Cancelar
                    </Button>
                    <Button
                        type="primary"
                        icon={<Check size={16} />}
                        onClick={onConfirm}
                        loading={isLoading}
                    >
                        Salvar no Banco
                    </Button>
                </Space>
            </StyledCard>
        </motion.div>
    );
};
