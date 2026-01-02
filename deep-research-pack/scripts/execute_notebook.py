"""
Script para ejecutar el notebook 04_roadmap_mvp.ipynb
y generar todos los outputs automáticamente.
"""
import sys
import os
import json
from pathlib import Path

# Agregar el directorio actual al path
current_dir = Path(__file__).parent
notebooks_dir = current_dir.parent / 'notebooks'
sys.path.insert(0, str(current_dir))

# Cambiar al directorio de notebooks
os.chdir(notebooks_dir)

# Importar dependencias
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Backend sin GUI para servidor
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime, timedelta

# Configurar encoding para Windows
import io
import sys
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# Importar helpers
try:
    from analysis_helpers import compare_features, plot_trend
    print("[OK] analysis_helpers cargado")
except ImportError:
    print("[WARN] analysis_helpers no encontrado, continuando sin helpers")
    def compare_features(*args, **kwargs):
        pass
    def plot_trend(*args, **kwargs):
        pass

# Configuración
try:
    plt.style.use('seaborn-v0_8')
except OSError:
    try:
        plt.style.use('seaborn')
    except OSError:
        plt.style.use('default')

sns.set_palette("husl")
OUTPUT_DIR = '../outputs'
os.makedirs(f'{OUTPUT_DIR}/charts', exist_ok=True)
os.makedirs(f'{OUTPUT_DIR}/reports', exist_ok=True)

print("=" * 60)
print("[INICIO] Ejecutando Notebook: 04_roadmap_mvp.ipynb")
print("=" * 60)

# ===== CELDA 1: Stack Tecnológico =====
print("\n[PASO 1] Ejecutando: Stack Tecnologico")
tech_stack = {
    'capa': [
        'Frontend/Backend',
        'Base de Datos',
        'Autenticación',
        'Vectores (RAG)',
        'Orquestación',
        'Pagos'
    ],
    'tecnologia': [
        'Next.js 14+ (App Router)',
        'Supabase PostgreSQL',
        'Supabase Auth',
        'Supabase Vector Store',
        'n8n',
        'Mercado Pago SDK'
    ],
    'proposito': [
        'Framework full-stack con SSR/SSG',
        'DB relacional con RLS (Ley 25.326)',
        'Auth segura y escalable',
        'RAG (Retrieval Augmented Generation)',
        'Workflows y webhooks automáticos',
        'Pagos en ARS con webhooks'
    ],
    'modo_argentina': [
        '✅',
        '✅ RLS para privacidad',
        '✅',
        '✅',
        '✅',
        '✅ Cobros en pesos'
    ]
}

df_stack = pd.DataFrame(tech_stack)
print("[INFO] Stack Tecnologico del MVP")
print(df_stack.to_string(index=False))

# ===== CELDA 2: Fases de Desarrollo =====
print("\n[PASO 2] Ejecutando: Fases de Desarrollo")
fases_desarrollo = [
    {
        'ladrillo': 1,
        'nombre': 'Cimiento de Arquitectura',
        'descripcion': 'Estructura base y reglas de juego',
        'features': [
            'Estructura Next.js con App Router',
            'Configuración Supabase',
            'Autenticación básica',
            'Layout y UI base (Shadcn)',
            'README y documentación técnica'
        ],
        'tiempo_estimado_dias': 3,
        'prioridad': 'Crítica',
        'ttfv_impacto': 'Base para todo'
    },
    {
        'ladrillo': 2,
        'nombre': 'El Cerebro (Supabase Schema)',
        'descripcion': 'Esquema de base de datos con RLS',
        'features': [
            'Tabla clients',
            'Tabla agent_logs',
            'Tabla knowledge_base (RAG)',
            'Tabla referrals',
            'Políticas RLS (Ley 25.326)'
        ],
        'tiempo_estimado_dias': 2,
        'prioridad': 'Crítica',
        'ttfv_impacto': 'Alto - Memoria del sistema'
    },
    {
        'ladrillo': 3,
        'nombre': 'Orquestador Maestro',
        'descripcion': 'Hub central que recibe webhooks y decide respuesta',
        'features': [
            'Ruta /api/orchestrator',
            'Identificación de cliente',
            'Lógica de Handoff (humano vs IA)',
            'Integración RAG',
            'Logging de interacciones'
        ],
        'tiempo_estimado_dias': 5,
        'prioridad': 'Crítica',
        'ttfv_impacto': 'Alto - Core del sistema'
    },
    {
        'ladrillo': 4,
        'nombre': 'Módulo de Pagos y Fiscal',
        'descripcion': 'Integración Mercado Pago + Asistente AFIP',
        'features': [
            'Generación de links de pago ARS',
            'Webhook de confirmación',
            'Asistente Fiscal (RG 4290)',
            'Actualización automática dashboard'
        ],
        'tiempo_estimado_dias': 4,
        'prioridad': 'Alta',
        'ttfv_impacto': 'Medio - Monetización'
    },
    {
        'ladrillo': 5,
        'nombre': 'Dashboard 4 Números Mágicos',
        'descripcion': 'Interfaz mobile-first con métricas accionables',
        'features': [
            'Métrica North Star destacada',
            '4 Números Mágicos',
            'Pipeline visual (Nuevo → Pago)',
            'Simulador de ROI',
            'Diseño mobile-first'
        ],
        'tiempo_estimado_dias': 6,
        'prioridad': 'Alta',
        'ttfv_impacto': 'Alto - Primera impresión'
    },
    {
        'ladrillo': 6,
        'nombre': 'Sistema de Referidos',
        'descripcion': 'Motor de crecimiento viral',
        'features': [
            'Generación de links únicos',
            'Acreditación automática de créditos',
            'Notificaciones WhatsApp',
            'Tracking de referidos'
        ],
        'tiempo_estimado_dias': 3,
        'prioridad': 'Media',
        'ttfv_impacto': 'Bajo - Growth hacking'
    }
]

df_fases = pd.DataFrame(fases_desarrollo)
print("[INFO] Fases de Desarrollo (Ladrillos 1-6)")
print(df_fases.to_string(index=False))

tiempo_total = df_fases['tiempo_estimado_dias'].sum()
print(f"\n[INFO] Tiempo total estimado: {tiempo_total} dias (~{tiempo_total/7:.1f} semanas)")

# ===== CELDA 3: Priorización JTBD =====
print("\n[PASO 3] Ejecutando: Priorizacion por JTBD")
jtbd_prioritization = [
    {
        'jtbd': 'Responder consultas WhatsApp 24/7',
        'feature': 'Orquestador + Handoff Logic',
        'ladrillo': 3,
        'impacto_usuario': 'Alto',
        'esfuerzo': 'Medio',
        'prioridad_score': 9
    },
    {
        'jtbd': 'Cumplir con AFIP sin riesgo',
        'feature': 'Asistente Fiscal (RG 4290)',
        'ladrillo': 4,
        'impacto_usuario': 'Alto',
        'esfuerzo': 'Bajo',
        'prioridad_score': 8
    },
    {
        'jtbd': 'Cobrar señas/pagos fácilmente',
        'feature': 'Mercado Pago Integration',
        'ladrillo': 4,
        'impacto_usuario': 'Alto',
        'esfuerzo': 'Medio',
        'prioridad_score': 8
    },
    {
        'jtbd': 'Ver resultados tangibles',
        'feature': 'Dashboard 4 Números Mágicos',
        'ladrillo': 5,
        'impacto_usuario': 'Alto',
        'esfuerzo': 'Alto',
        'prioridad_score': 7
    },
    {
        'jtbd': 'Automatizar respuestas repetitivas',
        'feature': 'RAG + Knowledge Base',
        'ladrillo': 2,
        'impacto_usuario': 'Medio',
        'esfuerzo': 'Alto',
        'prioridad_score': 6
    },
    {
        'jtbd': 'Recomendar servicio y ganar',
        'feature': 'Sistema de Referidos',
        'ladrillo': 6,
        'impacto_usuario': 'Bajo',
        'esfuerzo': 'Medio',
        'prioridad_score': 5
    }
]

df_jtbd = pd.DataFrame(jtbd_prioritization)
df_jtbd = df_jtbd.sort_values('prioridad_score', ascending=False)
print("[INFO] Priorizacion por JTBD")
print(df_jtbd.to_string(index=False))

# ===== CELDA 4: Métricas Mágicas =====
print("\n[PASO 4] Ejecutando: 4 Numeros Magicos")
metricas_magicas = {
    'numero': [1, 2, 3, 4],
    'nombre': [
        'Conversaciones Totales',
        'Leads Calificados',
        'Ventas/Cobros',
        'Tarea Semanal'
    ],
    'definicion': [
        'Mensajes procesados por la IA',
        'Interacciones con potencial de venta',
        'Pagos confirmados (Unidad de Valor)',
        'Acción específica que el dueño debe hacer'
    ],
    'objetivo_mvp': [
        '>100 conversaciones/semana',
        '>10 leads/semana',
        '>5 pagos/semana',
        '1 tarea clara definida'
    ],
    'fuente_datos': [
        'agent_logs.count()',
        'agent_logs WHERE handoff_to_human = true',
        'payments WHERE status = approved',
        'tasks WHERE week = current_week'
    ]
}

df_metricas = pd.DataFrame(metricas_magicas)
print("[INFO] Los 4 Numeros Magicos")
print(df_metricas.to_string(index=False))

# ===== CELDA 5: TTFV =====
print("\n[PASO 5] Ejecutando: Plan TTFV")
ttfv_plan = {
    'momento': [
        'T=0min',
        'T=2min',
        'T=5min',
        'T=8min',
        'T=10min'
    ],
    'accion': [
        'Cliente completa onboarding',
        'Configura WhatsApp Business',
        'IA responde primer mensaje de prueba',
        'Cliente ve respuesta en tiempo real',
        'Cliente ve métricas en dashboard'
    ],
    'victoria': [
        '✅ Cuenta creada',
        '✅ Integración lista',
        '✅ Primera interacción exitosa',
        '✅ Sistema funcionando',
        '✅ Valor visible (Primera Victoria)'
    ],
    'requisitos_tecnicos': [
        'Auth + Supabase configurado',
        'n8n + WhatsApp API conectado',
        'Orquestador funcionando',
        'Logging activo',
        'Dashboard mostrando datos'
    ]
}

df_ttfv = pd.DataFrame(ttfv_plan)
print("[INFO] Plan TTFV < 10 Minutos")
print(df_ttfv.to_string(index=False))

# ===== CELDA 6: Dependencias =====
print("\n[PASO 6] Ejecutando: Dependencias Tecnicas")
dependencias = {
    'ladrillo_dependiente': [2, 3, 3, 4, 5, 6],
    'ladrillo_requerido': [1, 1, 2, 3, 3, 3],
    'tipo_dependencia': [
        'Estructura base',
        'API routes',
        'Esquema DB',
        'Orquestador',
        'Datos de orquestador',
        'Sistema de clientes'
    ],
    'descripcion': [
        'Schema necesita estructura Next.js',
        'Orquestador necesita rutas API',
        'Orquestador necesita tablas DB',
        'Pagos usan orquestador para notificar',
        'Dashboard consume datos del orquestador',
        'Referidos usan sistema de clientes'
    ]
}

df_deps = pd.DataFrame(dependencias)
print("[INFO] Dependencias Tecnicas")
print(df_deps.to_string(index=False))

print("\n[INFO] Orden de Implementacion Recomendado:")
print("1. Ladrillo 1 (Cimiento)")
print("2. Ladrillo 2 (Cerebro/Schema)")
print("3. Ladrillo 3 (Orquestador)")
print("4. Ladrillo 4 (Pagos) - En paralelo con 5")
print("5. Ladrillo 5 (Dashboard) - En paralelo con 4")
print("6. Ladrillo 6 (Referidos) - Opcional para MVP")

# ===== CELDA 7: Visualización =====
print("\n[PASO 7] Generando visualizacion del roadmap...")
fig, ax = plt.subplots(figsize=(14, 8))

colores = {'Crítica': '#FF6B6B', 'Alta': '#4ECDC4', 'Media': '#95E1D3'}
y_pos = range(len(fases_desarrollo))

for i, fase in enumerate(fases_desarrollo):
    color = colores.get(fase['prioridad'], '#95E1D3')
    ax.barh(i, fase['tiempo_estimado_dias'], left=0, 
            color=color, alpha=0.7, edgecolor='black')
    ax.text(fase['tiempo_estimado_dias']/2, i, 
            f"Ladrillo {fase['ladrillo']}: {fase['nombre']}", 
            va='center', ha='center', fontweight='bold', fontsize=9)

ax.set_yticks(y_pos)
ax.set_yticklabels([f"L{f['ladrillo']}" for f in fases_desarrollo])
ax.set_xlabel('Días de Desarrollo', fontsize=12)
ax.set_title('Roadmap MVP - ROGERS IA (Ladrillos 1-6)', fontsize=14, fontweight='bold')
ax.grid(axis='x', alpha=0.3)

plt.tight_layout()
chart_path = f'{OUTPUT_DIR}/charts/roadmap_mvp.png'
plt.savefig(chart_path, dpi=300, bbox_inches='tight')
plt.close()
print(f"[OK] Grafico guardado en {chart_path}")

# ===== Guardar reportes =====
print("\n[PASO 8] Guardando reportes...")

# Guardar DataFrame de fases
report_path = f'{OUTPUT_DIR}/reports/fases_desarrollo.csv'
df_fases.to_csv(report_path, index=False, encoding='utf-8-sig')
print(f"[OK] Fases guardadas en {report_path}")

# Guardar DataFrame de JTBD
report_path = f'{OUTPUT_DIR}/reports/jtbd_prioritization.csv'
df_jtbd.to_csv(report_path, index=False, encoding='utf-8-sig')
print(f"[OK] Priorizacion JTBD guardada en {report_path}")

# Guardar resumen en JSON
resumen = {
    'tiempo_total_dias': int(tiempo_total),
    'tiempo_total_semanas': round(tiempo_total/7, 1),
    'ladrillos_criticos': [f['ladrillo'] for f in fases_desarrollo if f['prioridad'] == 'Crítica'],
    'ladrillos_altos': [f['ladrillo'] for f in fases_desarrollo if f['prioridad'] == 'Alta'],
    'ladrillos_medios': [f['ladrillo'] for f in fases_desarrollo if f['prioridad'] == 'Media'],
    'fecha_generacion': datetime.now().isoformat()
}

resumen_path = f'{OUTPUT_DIR}/reports/resumen_roadmap.json'
with open(resumen_path, 'w', encoding='utf-8') as f:
    json.dump(resumen, f, indent=2, ensure_ascii=False)
print(f"[OK] Resumen guardado en {resumen_path}")

print("\n" + "=" * 60)
print("[COMPLETADO] Notebook ejecutado exitosamente")
print("=" * 60)
print(f"\n[INFO] Outputs generados en: {OUTPUT_DIR}")
print(f"   - Charts: {OUTPUT_DIR}/charts/")
print(f"   - Reports: {OUTPUT_DIR}/reports/")

