import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { invoiceService } from '../services/api';
import { message } from 'antd';

interface InvoiceContextData {
    stats: any[];
    extractedData: any | null;
    loading: boolean;
    uploadInvoice: (file: File) => Promise<void>;
    confirmInvoice: () => Promise<void>;
    resetExtractedData: () => void;
    fetchStats: () => Promise<void>;
}

const InvoiceContext = createContext<InvoiceContextData>({} as InvoiceContextData);

export const InvoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [stats, setStats] = useState<any[]>([]);
    const [extractedData, setExtractedData] = useState<any | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchStats = useCallback(async () => {
        try {
            const data = await invoiceService.getStats();
            setStats(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch stats', err);
            setStats([]);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const uploadInvoice = async (file: File) => {
        setLoading(true);
        try {
            const data = await invoiceService.upload(file);
            setExtractedData(data);
            message.success('Fatura processada com sucesso!');
        } catch (err: any) {
            message.error(err.response?.data?.message || 'Erro ao processar fatura.');
        } finally {
            setLoading(false);
        }
    };

    const confirmInvoice = async () => {
        if (!extractedData) return;
        setLoading(true);
        try {
            await invoiceService.confirm(extractedData);
            message.success('Dados salvos no banco de dados!');
            setExtractedData(null);
            await fetchStats();
        } catch (err) {
            message.error('Erro ao salvar dados.');
        } finally {
            setLoading(false);
        }
    };

    const resetExtractedData = () => setExtractedData(null);

    return (
        <InvoiceContext.Provider value={{
            stats,
            extractedData,
            loading,
            uploadInvoice,
            confirmInvoice,
            resetExtractedData,
            fetchStats
        }}>
            {children}
        </InvoiceContext.Provider>
    );
};

export const useInvoice = () => useContext(InvoiceContext);
