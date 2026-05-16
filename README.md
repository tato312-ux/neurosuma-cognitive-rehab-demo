# NeuroSuma React Demo

Frontend React para el hackathon Jach'a Amuyt'a 2026.

## Concepto final

- ODS 3: Salud y Bienestar
- Poblacion objetivo: Alzheimer temprano y deterioro cognitivo amnesico temprano
- Enfoque: estimulacion cognitiva funcional personalizada
- Importante: la app no diagnostica ni promete curacion. Presenta una simulacion educativa con biomarcadores EEG conceptuales para seguimiento profesional

## Estructura

- Vista paciente: sesiones guiadas de estimulacion
- Vista profesional: ondas sinteticas en tiempo real, theta, alpha, beta, coherencia, theta/alpha y comparacion antes/despues
- Sincronizacion entre ventanas: `BroadcastChannel` y `localStorage`

## Modulos de estimulacion

1. Orientacion y memoria reciente
2. Lenguaje funcional y reconocimiento
3. Secuenciacion de rutina diaria

## Como correr

```bash
npm install
npm run sync
npm run dev
```

## Rutas

- `/?view=patient`
- `/?view=doctor`

Si entras sin parametro, la app muestra una pantalla inicial para elegir vista.

## Sincronizacion entre dispositivos

La app intenta conectarse primero a un servidor WebSocket en `ws://<host>:8787` y, si no lo encuentra, cae a sincronizacion local por navegador.

Ejemplos:

- Paciente en otra maquina: `http://IP-DE-TU-LAPTOP:5173/?view=patient&room=equipo1`
- Profesional en tu laptop: `http://localhost:5173/?view=doctor&room=equipo1`

Si el servidor WebSocket corre en otra IP o puerto:

- `?view=doctor&room=equipo1&wsHost=192.168.1.50&wsPort=8787`
- `?view=patient&room=equipo1&wsHost=192.168.1.50&wsPort=8787`

## Pitch corto

NeuroSuma propone una plataforma de estimulacion cognitiva funcional para personas con Alzheimer temprano. El paciente solo ve ejercicios guiados y el profesional observa en otra ventana biomarcadores EEG conceptuales y desempeno de sesion para apoyar decisiones de seguimiento.
