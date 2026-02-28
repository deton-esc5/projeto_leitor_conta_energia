import { Table, Column, Model, DataType } from 'sequelize-typescript';
import { ApiProperty } from '@nestjs/swagger';

@Table({
  tableName: 'invoices',
  timestamps: true,
  underscored: true,
})
export class Invoice extends Model {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Identificador único (UUID) gerado automaticamente no banco de dados.'
  })
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ApiProperty({
    example: '7204076116',
    description: 'Código de identificação do cliente na base da CEMIG (exibido no topo da fatura).'
  })
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  numero_cliente: string;

  @ApiProperty({
    example: 'JAN/2024',
    description: 'Mês e ano de competência da fatura no formato MMM/AAAA.'
  })
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  mes_referencia: string;

  @ApiProperty({
    example: 50.00,
    description: 'Quantidade total de Energia Elétrica faturada (kWh).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_eletrica_qtde: number;

  @ApiProperty({
    example: 47.75,
    description: 'Valor total do item Energia Elétrica em Reais (R$).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_eletrica_valor: number;

  @ApiProperty({
    example: 456.00,
    description: 'Quantidade de Energia SCEE s/ ICMS faturada (kWh).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_sceee_qtde: number;

  @ApiProperty({
    example: 232.42,
    description: 'Valor total do item Energia SCEE s/ ICMS em Reais (R$).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_sceee_valor: number;

  @ApiProperty({
    example: 456.00,
    description: 'Quantidade de Energia Compensada GD I (kWh). Geralmente abate o consumo total.'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_compensada_gd_qtde: number;

  @ApiProperty({
    example: -222.22,
    description: 'Valor da compensação de energia em Reais (R$). Deve ser negativo para representar desconto.'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  energia_compensada_gd_valor: number;

  @ApiProperty({
    example: 49.43,
    description: 'Valor da Contribuição de Iluminação Pública Municipal (R$).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  contrib_ilum_publica_municipal: number;

  @ApiProperty({
    example: 506.00,
    description: 'Soma do consumo real de energia (Elétrica + SCEE) em kWh.'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  consumo_energia_eletrica_kwh: number;

  @ApiProperty({
    example: 329.60,
    description: 'Valor total da fatura antes da aplicação dos descontos de compensação GD (R$).'
  })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  valor_total_sem_gd: number;
}
