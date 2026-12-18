export function mensajeConfirmacion(
  mensajes: Record<string, string>,
  valores: Record<string, string | undefined>,
  opcional?: string,
) {
  const completar = (texto: string) => texto.replace(/\{(\w+)\}/g, (_, clave) =>
    Object.hasOwn(valores, clave) ? valores[clave] ?? '' : ''
  );
  const extra = opcional ? ' ' + completar(mensajes.opcional) : '';
  return mensajes.confirmacion.split('{opcional}').map(completar).join(extra);
}

export function variablesDe(texto: string) {
  return [...new Set(texto.match(/\{\w+\}/g) ?? [])];
}
