"""
Helper functions para análisis de datos en notebooks
"""
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from typing import List, Dict, Any


def compare_features(
    features: List[Dict[str, Any]],
    metric: str = 'prioridad_score',
    title: str = 'Comparación de Features'
) -> pd.DataFrame:
    """
    Compara features y retorna DataFrame ordenado
    
    Args:
        features: Lista de diccionarios con features
        metric: Métrica para ordenar
        title: Título del análisis
    
    Returns:
        DataFrame ordenado
    """
    df = pd.DataFrame(features)
    if metric in df.columns:
        df = df.sort_values(metric, ascending=False)
    return df


def plot_trend(
    data: pd.DataFrame,
    x_col: str,
    y_col: str,
    title: str = 'Tendencia',
    figsize: tuple = (10, 6)
) -> None:
    """
    Crea gráfico de tendencia
    
    Args:
        data: DataFrame con datos
        x_col: Columna para eje X
        y_col: Columna para eje Y
        title: Título del gráfico
        figsize: Tamaño de la figura
    """
    plt.figure(figsize=figsize)
    plt.plot(data[x_col], data[y_col], marker='o')
    plt.title(title)
    plt.xlabel(x_col)
    plt.ylabel(y_col)
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.show()

