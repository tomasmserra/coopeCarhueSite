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
    name: 'Bolsa de Cereales de Bahía Blanca (BCP)',
    entity: 'Bolsa de Cereales y Productos de Bahía Blanca (BCP)',
    region: 'Bahía Blanca / Sur Bonaerense',
    website: 'https://bcp.org.ar/cotizaciones/precios-camara.asp',
    description: 'Fuente oficial de precios de cámara por día para Bahía Blanca.',
    isActive: true,
  },
  {
    id: 'BCR Rosario',
    name: 'Cámara Arbitral de Cereales de Rosario (BCR)',
    entity: 'Bolsa de Comercio de Rosario (BCR)',
    region: 'Rosario / Up-River',
    website: 'https://www.cac.bcr.com.ar/',
    description: 'Pizarra oficial diaria de Rosario en ARS y USD para Trigo, Maíz, Girasol, Soja y Sorgo.',
    isActive: true,
  },
  {
    id: 'Quequén / Dársena',
    name: 'Quequén (Necochea) y Dársena (Buenos Aires)',
    entity: 'Bolsa de Cereales y Productos de Bahía Blanca (BCP)',
    region: 'Quequén / Dársena',
    website: 'https://bcp.org.ar/cotizaciones/precios-camara.asp',
    description: 'Precios diarios de cámara para los puertos de Quequén y Dársena.',
    isActive: true,
  },
];
