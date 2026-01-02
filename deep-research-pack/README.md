# 📊 Deep Research Pack - ROGERS IA

Análisis de datos y roadmap para el MVP de ROGERS IA.

## 🚀 Instalación

### 1. Instalar dependencias de Python

```bash
pip install -r requirements.txt
```

O si usas un entorno virtual:

```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
```

### 2. Instalar kernel de Jupyter

```bash
python -m ipykernel install --user --name=rogers-ia --display-name "Python (ROGERS IA)"
```

## 📓 Notebooks Disponibles

1. **00_index.ipynb** - Índice general
2. **01_evidencia.ipynb** - Análisis de evidencia de mercado
3. **02_benchmark.ipynb** - Benchmark de competidores
4. **03_jtbd.ipynb** - Jobs To Be Done
5. **04_roadmap_mvp.ipynb** - Roadmap del MVP (Ladrillos 1-6)

## 🛠️ Estructura

```
deep-research-pack/
├── notebooks/          # Notebooks de análisis
├── scripts/            # Scripts de ayuda
│   └── analysis_helpers.py
├── data/               # Datos procesados
│   ├── raw/
│   └── processed/
├── outputs/            # Resultados y gráficos
│   ├── charts/
│   └── reports/
└── requirements.txt    # Dependencias Python
```

## ✅ Verificación

Para verificar que todo está instalado correctamente:

```python
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
print("✅ Todas las dependencias están instaladas")
```

## 📝 Notas

- Los notebooks usan Python 3.8+
- Se recomienda usar un entorno virtual
- Los gráficos se guardan en `outputs/charts/`

