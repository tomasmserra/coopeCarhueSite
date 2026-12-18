export const SECCIONES_EDITABLES = [
  { slug: 'cereales', name: 'Pizarra y Cereales', category: 'Producción Agropecuaria' },
  { slug: 'hacienda', name: 'Hacienda & Remates', category: 'Producción Agropecuaria' },
  { slug: 'insumos', name: 'Insumos Agrícolas', category: 'Producción Agropecuaria' },
  { slug: 'combustibles', name: 'Combustibles PUMA', category: 'Producción Agropecuaria' },
  { slug: 'veterinaria', name: 'Veterinaria & Nutrición', category: 'Producción Agropecuaria' },
  { slug: 'ferreteria', name: 'Ferretería Industrial', category: 'Comercio & Servicios' },
  { slug: 'corralon', name: 'Corralón de Materiales', category: 'Comercio & Servicios' },
  { slug: 'repuestos', name: 'Repuestos Agrícolas', category: 'Comercio & Servicios' },
  { slug: 'autoservicio', name: 'Autoservicio & Panadería', category: 'Comercio & Servicios' },
  { slug: 'seguros', name: 'Seguros La Segunda', category: 'Comercio & Servicios' },
  { slug: 'avalian', name: 'Avalian Cobertura Médica', category: 'Comercio & Servicios' },
  { slug: 'administracion', name: 'Administración & Finanzas', category: 'Comercio & Servicios' },
  { slug: 'contacto', name: 'Contacto', category: 'Comercio & Servicios' },
  { slug: 'inicio', name: 'Inicio', category: 'Comercio & Servicios' },
  { slug: 'institucional', name: 'Institucional', category: 'Comercio & Servicios' },
  { slug: 'noticias', name: 'Noticias', category: 'Comercio & Servicios' },
] as const;
export const permisosSecciones = SECCIONES_EDITABLES.map(s => `seccion:${s.slug}`);
export function puedeEditarSeccion(permissions: readonly string[], slug: string): boolean {
  return SECCIONES_EDITABLES.some(s => s.slug === slug) && (permissions.includes('secciones') || permissions.includes(`seccion:${slug}`));
}

export function puedeEditarCatalogo(permissions: readonly string[]) {
  return permissions.includes('insumos') || puedeEditarSeccion(permissions, 'insumos');
}
