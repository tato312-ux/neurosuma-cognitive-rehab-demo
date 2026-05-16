from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
import math
import random

import numpy as np
import pandas as pd
import requests
import streamlit as st


st.set_page_config(
    page_title="NeuroSuma",
    page_icon="🧠",
    layout="wide",
)


@dataclass
class SessionState:
    attention: float
    stress: float
    plasticity: float
    adherence: float
    exercise: str


EXERCISES = [
    "Memoria de trabajo",
    "Atencion sostenida",
    "Respiracion guiada",
    "Coordinacion bilateral",
]


def build_timeseries(minutes: int = 20) -> pd.DataFrame:
    now = datetime.utcnow()
    points = []
    for idx in range(minutes):
        t = now - timedelta(minutes=minutes - idx)
        base_attention = 52 + 12 * math.sin(idx / 3.2)
        base_stress = 48 + 10 * math.cos(idx / 4.1)
        attention = max(20, min(95, base_attention + random.uniform(-6, 6)))
        stress = max(15, min(90, base_stress + random.uniform(-5, 5)))
        plasticity = max(25, min(98, 58 + (attention * 0.35) - (stress * 0.18)))
        points.append(
            {
                "timestamp": t,
                "Atencion": round(attention, 1),
                "Estres": round(stress, 1),
                "Indice de plasticidad": round(plasticity, 1),
            }
        )
    return pd.DataFrame(points)


def summarize_session(data: pd.DataFrame) -> SessionState:
    attention = float(data["Atencion"].iloc[-1])
    stress = float(data["Estres"].iloc[-1])
    plasticity = float(data["Indice de plasticidad"].iloc[-1])
    adherence = max(60.0, min(96.0, 72 + plasticity * 0.22 - stress * 0.1))
    if stress > 65:
        exercise = "Respiracion guiada"
    elif attention < 45:
        exercise = "Atencion sostenida"
    elif plasticity < 60:
        exercise = "Coordinacion bilateral"
    else:
        exercise = "Memoria de trabajo"
    return SessionState(attention, stress, plasticity, adherence, exercise)


def build_history() -> pd.DataFrame:
    sessions = np.arange(1, 8)
    plasticity = [49, 53, 56, 60, 64, 69, 73]
    stress = [66, 63, 61, 58, 54, 50, 46]
    return pd.DataFrame(
        {
            "Sesion": sessions,
            "Plasticidad estimada": plasticity,
            "Carga de estres": stress,
        }
    )


def local_recommendation(state: SessionState) -> str:
    if state.stress > 65:
        return (
            "Se detecta sobrecarga fisiologica. La prioridad es bajar activacion "
            "autonomica con respiracion guiada y una tarea cognitiva breve."
        )
    if state.attention < 45:
        return (
            "La atencion sostenida esta descendiendo. Conviene usar un bloque corto "
            "de entrenamiento cognitivo con pausas y retroalimentacion visual."
        )
    if state.plasticity > 70:
        return (
            "El usuario muestra una respuesta favorable al entrenamiento. Se puede "
            "subir la dificultad de memoria de trabajo manteniendo baja la carga de estres."
        )
    return (
        "La sesion es estable. Recomendamos continuar con ejercicios multimodales "
        "breves para reforzar plasticidad sin fatiga excesiva."
    )


def ollama_recommendation(state: SessionState) -> str | None:
    prompt = f"""
Eres un asistente clinico para una demo de hackathon.
Resume en 2 frases una recomendacion clara y humana en espanol.
Contexto:
- atencion: {state.attention:.1f}
- estres: {state.stress:.1f}
- indice de plasticidad: {state.plasticity:.1f}
- ejercicio recomendado: {state.exercise}
Enfatiza bienestar, rehabilitacion cognitiva y bajo costo.
"""
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": "phi3", "prompt": prompt, "stream": False},
            timeout=8,
        )
        response.raise_for_status()
        payload = response.json()
        return payload.get("response", "").strip() or None
    except Exception:
        return None


st.markdown(
    """
    # NeuroSuma
    **ODS 3 - Salud y Bienestar**

    Plataforma de neurorehabilitacion cognitiva de bajo costo para adultos mayores,
    basada en biofeedback y principios de neuroplasticidad.
    """
)

with st.sidebar:
    st.header("Demo")
    source = st.selectbox(
        "Fuente de senal",
        ["Simulada para pitch", "EEG/GSR real (proximo paso)"],
        index=0,
    )
    use_ia = st.toggle("Usar IA local con Ollama", value=False)
    session_type = st.selectbox("Tipo de sesion", EXERCISES, index=0)
    st.caption(
        "Si no hay hardware conectado, la demo sigue funcionando con senales simuladas."
    )

signal = build_timeseries()
state = summarize_session(signal)
history = build_history()
recommendation = ollama_recommendation(state) if use_ia else None
if not recommendation:
    recommendation = local_recommendation(state)

left, center, right = st.columns([1.1, 1.3, 1.1])

with left:
    st.subheader("Problema")
    st.write(
        "Muchos adultos mayores en Bolivia no acceden a rehabilitacion cognitiva "
        "continua. Cuando el entrenamiento no se personaliza, baja la adherencia "
        "y se desaprovecha la capacidad de reorganizacion cerebral."
    )
    st.subheader("Mecanismo neurocientifico")
    st.write(
        "La neuroplasticidad permite fortalecer conexiones neuronales mediante "
        "repeticion, retroalimentacion inmediata y tareas graduales. El biofeedback "
        "ayuda a ajustar la carga cognitiva y evitar sobreestres."
    )

with center:
    st.subheader("Estado en tiempo real")
    metric_1, metric_2, metric_3, metric_4 = st.columns(4)
    metric_1.metric("Atencion", f"{state.attention:.0f}/100")
    metric_2.metric("Estres", f"{state.stress:.0f}/100", delta="-6 vs base")
    metric_3.metric("Plasticidad", f"{state.plasticity:.0f}/100", delta="+9 progreso")
    metric_4.metric("Adherencia", f"{state.adherence:.0f}%")

    st.line_chart(
        signal.set_index("timestamp")[["Atencion", "Estres", "Indice de plasticidad"]],
        height=320,
    )
    st.caption(
        f"Sesion actual: {session_type}. Fuente: {source}. "
        "En version final, aqui entran EEG o GSR desde BrainFlow/OpenBCI."
    )

with right:
    st.subheader("Intervencion adaptativa")
    st.info(f"Ejercicio sugerido: **{state.exercise}**")
    st.write(recommendation)
    st.subheader("Por que es viable")
    st.write(
        "Se puede implementar con GSR o EEG de bajo costo, sesiones cortas, "
        "funcionamiento offline y recomendaciones locales para centros de salud "
        "o programas comunitarios."
    )

st.divider()

col_a, col_b = st.columns([1.1, 1])

with col_a:
    st.subheader("Evidencia de progreso")
    st.bar_chart(history.set_index("Sesion"))
    st.write(
        "La meta del sistema no es diagnosticar, sino ajustar la terapia: si baja "
        "la carga de estres y sube el indice de plasticidad, el entrenamiento puede "
        "escalar de forma segura."
    )

with col_b:
    st.subheader("Como se vende en el pitch")
    st.markdown(
        """
        - **Problema local:** poco acceso a rehabilitacion cognitiva continua y personalizada.
        - **ODS 3:** bienestar y envejecimiento saludable.
        - **Neurociencia:** plasticidad cerebral + biofeedback para ajustar carga cognitiva.
        - **IA minima:** interpretacion local de la sesion y recomendacion adaptativa.
        - **Demo:** dashboard funcional ahora; integracion con OpenBCI/GSR como siguiente paso.
        """
    )

st.divider()
st.subheader("Pitch de 30 segundos")
st.success(
    "NeuroSuma es una plataforma de rehabilitacion cognitiva de bajo costo para "
    "adultos mayores bolivianos. Usa principios de neuroplasticidad y biofeedback "
    "para adaptar ejercicios en tiempo real, mejorar adherencia y apoyar el bienestar "
    "mental sin depender de conectividad permanente."
)
