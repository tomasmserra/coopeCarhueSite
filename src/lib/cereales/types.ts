export interface GrainQuote {
  crop: string;
  destination: string;
  pizarraPrice: number;
  currency: 'ARS' | 'USD';
  condition: 'Disponible' | 'Futuro';
  futureMonth?: string;
  variation: number;
  source: string;
  sourceUrl?: string;
  date: Date;
}

export interface StagedQuoteComparison {
  cerealId?: string;
  crop: string;
  destination: string;
  condition: 'Disponible' | 'Futuro';
  currency: 'ARS' | 'USD';
  previousPrice: number;
  newPrice: number;
  difference: number;
  differencePercent: number;
  variation: number;
  source: string;
  date: string;
}

export interface DataSourceDefinition {
  id: string;
  name: string;
  entity: string;
  region: string;
  website: string;
  description: string;
  isActive: boolean;
}

export interface SyncResult {
  success: boolean;
  mode: 'auto_published' | 'staged';
  syncedCount: number;
  updatedCount: number;
  createdCount: number;
  sourcesUsed: string[];
  errors: string[];
  message: string;
  timestamp: Date;
  stagedQuotes?: StagedQuoteComparison[];
}

export const OFFICIAL_SOURCES: DataSourceDefinition[] = [
  {
    id: 'CAC Bahía Blanca',
    name: 'Cámara Arbitral de Cereales de Bahía Blanca',
    entity: 'Bolsa de Cereales y Productos de Bahía Blanca (BCP)',
    region: 'Bahía Blanca / Sur Bonaerense',
    website: 'https://bcp.org.ar',
    description: 'Referente principal de cotizaciones para el nodo portuario de Ingeniero White y el sudoeste bonaerense (Carhué, Guaminí, Coronel Suárez). Especialista en Trigo Pan y Cebada.',
    isActive: true,
  },
  {
    id: 'BCR Rosario',
    name: 'Cámara Arbitral de Cereales de Rosario',
    entity: 'Bolsa de Comercio de Rosario (BCR)',
    region: 'Rosario / Up-River',
    website: 'https://www.bcr.com.ar',
    description: 'Pizarra de referencia internacional para Soja, Maíz y derivados agroindustriales. Rueda operativa de mayor liquidez de la República Argentina.',
    isActive: true,
  },
  {
    id: 'CABC Buenos Aires',
    name: 'Cámara Arbitral de la Bolsa de Cereales de Buenos Aires',
    entity: 'Bolsa de Cereales de Buenos Aires (BCBA)',
    region: 'Buenos Aires / Dársena / Quequén',
    website: 'https://www.bolsadecereales.com',
    description: 'Cotizaciones oficiales para terminales de Puerto de Buenos Aires, Dock Sud y puerto de Quequén (Necochea).',
    isActive: true,
  },
  {
    id: 'SIO-Granos',
    name: 'Sistema de Información de Operaciones de Granos (SIO-Granos)',
    entity: 'Secretaría de Bioeconomía de la Nación',
    region: 'Nacional (Bahía Blanca, Rosario, Necochea, Dársena)',
    website: 'https://siogranos.magyp.gob.ar',
    description: 'Plataforma oficial obligatoria de registro de contratos agropecuarios. Aporta precios promedio ponderados por volumen real liquidado.',
    isActive: true,
  },
];
