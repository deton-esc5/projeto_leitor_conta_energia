import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as AntUpload, message, Progress } from 'antd';
import { UploadCloud, FileText, CheckCircle, Loader2 } from 'lucide-react';

const UploadContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border: 2px dashed ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: ${props => props.theme.colors.textSecondary};
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.background};
  }
`;

const IconWrapper = styled(motion.div)`
  margin-bottom: 16px;
  color: ${props => props.theme.colors.primary};
`;

const ProgressWrapper = styled.div`
  margin-top: 20px;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
`;

interface Props {
    onUploadSuccess: (file: File) => void;
    isLoading: boolean;
}

export const UploadArea: React.FC<Props> = ({ onUploadSuccess, isLoading }) => {
    const [isHovered, setIsHovered] = useState(false);

    const customRequest = async (options: any) => {
        const { file, onSuccess, onError } = options;
        try {
            onSuccess("ok");
        } catch (err) {
            onError(err);
        }
    };

    return (
        <UploadContainer
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            animate={{ scale: isHovered ? 1.02 : 1 }}
        >
            <AntUpload.Dragger
                multiple={false}
                showUploadList={false}
                accept=".pdf"
                customRequest={customRequest}
                onChange={(info) => {
                    if (info.file.status === 'uploading') return;
                    if (info.file.status === 'done') {
                        onUploadSuccess(info.file.originFileObj as File);
                    }
                }}
                disabled={isLoading}
                style={{ background: 'transparent', border: 'none' }}
            >
                <IconWrapper
                    animate={isLoading ? { rotate: 360 } : { y: isHovered ? -5 : 0 }}
                    transition={isLoading ? { repeat: Infinity, duration: 2, ease: "linear" } : { type: 'spring', stiffness: 300 }}
                >
                    {isLoading ? <Loader2 size={48} /> : <UploadCloud size={48} />}
                </IconWrapper>
                <h3 style={{ marginBottom: 8, color: '#fff' }}>
                    {isLoading ? 'IA Processando...' : 'Arraste sua fatura aqui'}
                </h3>
                <p>
                    {isLoading
                        ? 'Analisando PDF e extraindo dados...'
                        : 'PDFs de contas de energia elétrica (CEMIG, etc)'}
                </p>

                {isLoading && (
                    <div style={{ marginTop: 20 }}>
                        <Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#64ffda' }} />
                    </div>
                )}
            </AntUpload.Dragger>
        </UploadContainer>
    );
};
