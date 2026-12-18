export type Integrante = { nombre: string; cargo: string; telefono: string; email: string };

// Los campos de los bloques del editor se almacenan como cadenas.
export function integrantesDe(valor?: string): Integrante[] {
  const lista = JSON.parse(valor || '[]');
  if (!Array.isArray(lista) || lista.length > 30) throw new Error('Lista de integrantes inválida');
  return lista.map(persona => {
    const { nombre, cargo, telefono, email } = persona;
    if (![nombre, cargo, telefono, email].every(v => typeof v === 'string' && v.length <= 150)) {
      throw new Error('Datos de integrante inválidos');
    }
    return { nombre, cargo, telefono, email };
  });
}

export function validarIntegrantes(valor: unknown): string {
  if (typeof valor !== 'string') throw new Error('Lista inválida');
  return JSON.stringify(integrantesDe(valor).map(p => {
    const nombre = p.nombre.trim(), cargo = p.cargo.trim(), telefono = p.telefono.trim(), email = p.email.trim();
    if (!nombre || !cargo || !/^[+\d() .-]{5,40}$/.test(telefono) || !/\d/.test(telefono)
        || (email && !/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email))) {
      throw new Error('Revisá el nombre, cargo, teléfono y correo de cada integrante');
    }
    return { nombre, cargo, telefono, email };
  }));
}
