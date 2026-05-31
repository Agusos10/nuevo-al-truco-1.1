# Asistente de Truco Argentino ⚔️

Un asistente y calculador interactivo web de Truco Argentino diseñado para optimizar el juego en tiempo real. Cuenta con un diseño elegante, intuitivo y optimizado con tipografías claras, controles rápidos y asistencia táctica.

## 🚀 Características Clave

- **Calculadora de Envido y Flor**:
  - Seleccioná entre **2 o 3 cartas** de manera flexible sin tener que configurar modos rígidos de juego.
  - Activá o desactivá la regla de **Flor** con un solo botón interactivo 🌸.
  - Cálculo instantáneo de puntos con explicaciones detalladas y consejos estratégicos según las cartas seleccionadas.
- **Asistente de Apuestas Interactivo (Entrenador)**:
  - Navegá y seleccioná las jugadas reales que van sucediendo en tu mesa física de juego.
  - Conocé inmediatamente cuáles son tus opciones válidas de respuesta técnica en cada situación (Envido, Real Envido, Falta Envido, Truco, Reviros).
  - Visualizá los puntos en juego frente a respuestas afirmativas o negativas de inmediato.
- **Códigos del Mazo y Señas**:
  - Jerarquía completa de cartas ordenada paso a paso con sus respectivas señas tradicionales gráficas.
  - Señas de Truco detalladas con indicaciones físicas de gestos faciales interactivos.
  - Sección de códigos tradicionales de comunicación para mesas de **4 Jugadores** y **6 Jugadores (Punta y Hacha)** 🤝.

---

## 🛠️ Configuración y Ejecución Local

Para clonar y correr este asistente de Truco en tu computadora localmente, seguí estos pasos:

### Prerrequisitos

Necesitás tener instalado [Node.js](https://nodejs.org/) (Versión 18 o superior recomendada) y un gestor de paquetes como `npm`.

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```
El servidor de desarrollo correrá la aplicación en entorno dinámico rápido.

### 3. Compilar para Producción

```bash
npm run build
```
Esto creará la build estática optimizada en la carpeta `/dist` junto con la compilación optimizada del backend Express en `/dist/server.cjs`.

---

## 🌐 Despliegue e Integración

### Optimización listas para Vercel ⚡
La aplicación está configurada para funcionar de manera nativa en Vercel como un proyecto Full Stack / Serverless.
- El archivo `vercel.json` rutea las llamadas `/api/*` directamente a la función serverless exportada en el backend `server.ts`.
- La interfaz del cliente es servida de forma estática ultra-rápida.

### Soporte e Integración con GitHub 🐙
Esta estructura está adaptada para acoplarse perfectamente al ecosistema de GitHub:
- Se incluye un flujo de integración continua (**GitHub Actions**) para validar que el proyecto compile de forma impecable y apruebe el análisis de tipos (`lint`) en cada confirmación (`push` o `Pull Request`).
- Soporta exportación directa o vinculación con servicios automáticos como Render o Vercel a través de conexiones de repositorios de GitHub tradicionales.
