/**
 * Detector automático de rubro del negocio
 * Basado en nombre de empresa, CUIT y palabras clave
 * Optimizado para mercado argentino con logging estructurado
 */

export interface RubroDetectado {
  rubro: string
  confianza: number
  categoria: 'servicios' | 'comercio' | 'manufactura' | 'tech' | 'salud' | 'educacion' | 'gastronomia' | 'belleza' | 'transporte' | 'construccion' | 'inmobiliaria' | 'otro'
  keywordsEncontrados?: string[]
  metodoDeteccion?: 'keywords' | 'cuit' | 'fallback'
}

// Keywords expandidas para mercado argentino
const RUBROS_KEYWORDS: Record<string, string[]> = {
  servicios: [
    'consultoría', 'consultoria', 'asesoría', 'asesoria', 'servicios', 'consultora', 'asesor',
    'abogado', 'abogados', 'estudio jurídico', 'bufete', 'contador', 'contadores', 'estudio contable',
    'arquitecto', 'arquitectos', 'estudio arquitectura', 'ingeniero', 'notario', 'martillero',
    'gestoría', 'gestoria', 'tramites', 'trámites', 'asesoramiento'
  ],
  comercio: [
    'comercio', 'venta', 'tienda', 'retail', 'distribuidor', 'mayorista', 'minorista',
    'supermercado', 'super', 'kiosco', 'kiosco', 'almacén', 'almacen', 'negocio',
    'local comercial', 'shopping', 'boutique', 'ferretería', 'ferreteria', 'mueblería',
    'muebleria', 'electrodomésticos', 'electrodomesticos', 'indumentaria', 'calzado',
    'juguetería', 'jugueteria', 'bazar', 'papelería', 'papeleria'
  ],
  manufactura: [
    'fábrica', 'fabrica', 'producción', 'produccion', 'manufactura', 'industrial',
    'maquinaria', 'equipamiento', 'maquinarias', 'metalúrgica', 'metalurgica',
    'plásticos', 'plasticos', 'textil', 'confección', 'confeccion', 'packaging'
  ],
  tech: [
    'tecnología', 'tecnologia', 'software', 'sistemas', 'informática', 'informatica',
    'desarrollo', 'digital', 'app', 'web', 'aplicaciones', 'programación', 'programacion',
    'it', 'sistemas informáticos', 'sistemas informaticos', 'computación', 'computacion',
    'data', 'datos', 'cloud', 'saas', 'ecommerce', 'e-commerce'
  ],
  salud: [
    'salud', 'médico', 'medico', 'médica', 'medica', 'clínica', 'clinica', 'hospital',
    'farmacia', 'farmacias', 'odontología', 'odontologia', 'dentista', 'dental',
    'veterinaria', 'veterinarias', 'vet', 'psicólogo', 'psicologo', 'psicología',
    'psicologia', 'kinesiología', 'kinesiologia', 'fisioterapia', 'nutrición', 'nutricion',
    'laboratorio', 'análisis clínicos', 'analisis clinicos'
  ],
  educacion: [
    'educación', 'educacion', 'enseñanza', 'ensenanza', 'academia', 'colegio', 'escuela',
    'universidad', 'capacitación', 'capacitacion', 'cursos', 'instituto', 'centro educativo',
    'jardín', 'jardin', 'guardería', 'guarderia', 'preparatorio', 'terciario'
  ],
  gastronomia: [
    'restaurante', 'restaurant', 'café', 'cafe', 'bar', 'barbacoa', 'asado', 'parrilla',
    'pizzería', 'pizzeria', 'delivery', 'comida rápida', 'comida rapida', 'fast food',
    'catering', 'eventos', 'confitería', 'confiteria', 'heladería', 'heladeria',
    'panadería', 'panaderia', 'rotisería', 'rotiseria', 'comidas', 'menú', 'menu'
  ],
  belleza: [
    'peluquería', 'peluqueria', 'salón', 'salon', 'belleza', 'estética', 'estetica',
    'cosmética', 'cosmetica', 'manicuría', 'manicuria', 'pedicuría', 'pedicuria',
    'spa', 'masajes', 'depilación', 'depilacion', 'tratamientos', 'makeup', 'maquillaje',
    'barbería', 'barberia', 'barbero', 'peinados'
  ],
  transporte: [
    'transporte', 'logística', 'logistica', 'fletes', 'mudanzas', 'remis', 'taxi',
    'uber', 'cabify', 'mensajería', 'mensajeria', 'cadete', 'cadeteria', 'delivery',
    'camiones', 'fletero', 'fleteros', 'courier', 'envíos', 'envios'
  ],
  construccion: [
    'construcción', 'construccion', 'obras', 'albañil', 'albañilería', 'albanileria',
    'plomero', 'plomería', 'plomeria', 'electricista', 'electricidad', 'pintor',
    'pintura', 'carpintero', 'carpintería', 'carpinteria', 'herrería', 'herreria',
    'gasista', 'instalaciones', 'refacciones', 'remodelación', 'remodelacion',
    'arquitectura', 'ingeniería civil', 'ingenieria civil'
  ],
  inmobiliaria: [
    'inmobiliaria', 'inmobiliarias', 'corredor', 'corredores', 'propiedades',
    'alquileres', 'venta de propiedades', 'administración de consorcios',
    'administracion de consorcios', 'tasaciones', 'remates', 'desarrollos inmobiliarios'
  ],
}

/**
 * Obtiene sugerencia de rubro basado en el CUIT
 * El primer dígito del CUIT puede indicar tipo de actividad
 */
function sugerirRubroPorCuit(cuit?: string): { categoria?: RubroDetectado['categoria'], confianza: number } {
  if (!cuit) return { confianza: 0 }

  const cuitSinGuiones = cuit.replace(/-/g, '')
  if (cuitSinGuiones.length < 2) return { confianza: 0 }

  const primerDigito = cuitSinGuiones[0]

  // Mapeo de dígitos CUIT a tipos de actividad (simplificado)
  // 20-23: Personas físicas
  // 24: Sociedades
  // 27: Sociedades extranjeras
  // 30: Sociedades anónimas
  // 33: Sociedades de responsabilidad limitada
  // 34: Sociedades en comandita
  
  // Nota: El CUIT no determina directamente el rubro, pero podemos usar
  // patrones conocidos para algunas actividades específicas
  
  return { confianza: 0 } // Por ahora, no usamos CUIT para detectar rubro directamente
}

/**
 * Detecta rubro del negocio basado en nombre y CUIT
 */
export function detectarRubro(
  empresaNombre: string,
  cuit?: string
): RubroDetectado {
  const nombreLower = empresaNombre.toLowerCase().trim()
  
  // Logging estructurado (en desarrollo se puede ver en consola)
  const log = {
    empresaNombre,
    cuit: cuit || 'no proporcionado',
    timestamp: new Date().toISOString(),
    matches: [] as Array<{ categoria: string; keywords: string[]; confianza: number }>
  }

  if (!nombreLower || nombreLower.length < 2) {
    console.warn('[RUBRO-DETECTOR] Nombre de empresa muy corto o vacío', log)
    return {
      rubro: 'Otro',
      confianza: 0,
      categoria: 'otro',
      metodoDeteccion: 'fallback'
    }
  }

  let mejorMatch: RubroDetectado = {
    rubro: 'Otro',
    confianza: 0,
    categoria: 'otro',
  }

  // Buscar coincidencias por categoría
  for (const [categoria, keywords] of Object.entries(RUBROS_KEYWORDS)) {
    const keywordsEncontrados = keywords.filter((keyword) =>
      nombreLower.includes(keyword)
    )

    if (keywordsEncontrados.length > 0) {
      // Calcular confianza basada en:
      // 1. Porcentaje de keywords encontrados vs total (máx 60%)
      // 2. Bonus si encuentra múltiples keywords (máx 40%)
      const ratioKeywords = Math.min(keywordsEncontrados.length / keywords.length, 1)
      const bonusMultiples = Math.min(keywordsEncontrados.length * 0.15, 0.4)
      const confianza = (ratioKeywords * 60 + bonusMultiples * 100)

      log.matches.push({
        categoria,
        keywords: keywordsEncontrados,
        confianza
      })

      if (confianza > mejorMatch.confianza) {
        mejorMatch = {
          rubro: categoria.charAt(0).toUpperCase() + categoria.slice(1),
          confianza: Math.round(confianza),
          categoria: categoria as RubroDetectado['categoria'],
          keywordsEncontrados,
          metodoDeteccion: 'keywords'
        }
      }
    }
  }

  // Intentar sugerencia por CUIT (por ahora no se usa, pero está preparado)
  const sugerenciaCuit = sugerirRubroPorCuit(cuit)
  if (sugerenciaCuit.confianza > mejorMatch.confianza && sugerenciaCuit.categoria) {
    mejorMatch = {
      rubro: sugerenciaCuit.categoria.charAt(0).toUpperCase() + sugerenciaCuit.categoria.slice(1),
      confianza: Math.round(sugerenciaCuit.confianza),
      categoria: sugerenciaCuit.categoria,
      metodoDeteccion: 'cuit'
    }
  }

  // Si no hay match, usar "Otro"
  if (mejorMatch.confianza === 0) {
    mejorMatch = {
      rubro: 'Otro',
      confianza: 0,
      categoria: 'otro',
      metodoDeteccion: 'fallback'
    }
  }

  // Logging en desarrollo (solo si hay resultados interesantes)
  if (mejorMatch.confianza > 0 && mejorMatch.categoria !== 'otro') {
    console.log('[RUBRO-DETECTOR] Rubro detectado:', {
      ...log,
      resultado: {
        rubro: mejorMatch.rubro,
        categoria: mejorMatch.categoria,
        confianza: mejorMatch.confianza,
        metodo: mejorMatch.metodoDeteccion,
        keywords: mejorMatch.keywordsEncontrados
      }
    })
  } else {
    console.warn('[RUBRO-DETECTOR] No se pudo detectar rubro específico', log)
  }

  return mejorMatch
}

