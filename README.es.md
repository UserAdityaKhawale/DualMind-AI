# DualMind AI

**Idiomas:** [English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · Español

Haz una pregunta a varios modelos de IA, compara sus respuestas, deja que se revisen entre sí y genera una síntesis estructurada. DualMind AI usa tus propias claves API (BYOK).

> **Aviso:** Los modelos de IA pueden equivocarse o dar respuestas incompletas. Que varios modelos coincidan no demuestra que algo sea cierto. Verifica los datos importantes con fuentes fiables e independientes.

## Qué hace DualMind AI

- Envía la misma pregunta a modelos seleccionados de OpenAI, Google Gemini y Anthropic Claude.
- Muestra las respuestas mientras llegan y permite revisiones cruzadas.
- Separa acuerdos, desacuerdos y correcciones en la síntesis final.
- Guarda el historial localmente en IndexedDB de este navegador.
- Guarda aquí mismo la preferencia de idioma y el modo claro/oscuro.

## Inicio rápido

Necesitas Node.js 22 o posterior y npm. Desde la carpeta del proyecto:

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

Abre [http://localhost:3000](http://localhost:3000). La web usa el puerto 3000 y la API el 3001.

~~~powershell
npm.cmd test
npm.cmd run build
npm.cmd start
~~~

## Cómo se comparan los modelos

1. Escribe una pregunta y selecciona dos o más modelos.
2. Cada modelo recibe la pregunta original de forma independiente.
3. Los modelos revisan respuestas correctas; ninguno revisa su propia respuesta.
4. Un modelo apto crea una síntesis a partir de las respuestas y revisiones.

Con N modelos, una ejecución completa puede incluir N respuestas, N × (N − 1) revisiones dirigidas y una o varias llamadas de síntesis. El proveedor puede cobrar por el uso de su API.

## Privacidad y claves API

- Las claves permanecen en la memoria JavaScript de la pestaña actual y se borran al recargar o cerrar la página.
- La clave y la pregunta se envían a DualMind API y al proveedor elegido solo para la operación iniciada.
- Las claves no se guardan en IndexedDB, localStorage ni en la configuración del servidor.
- El historial se guarda en IndexedDB de este navegador y no se sincroniza con otros dispositivos.
- Usa HTTPS para instalaciones remotas. Antes de ofrecer una instancia pública, añade autenticación y protección contra abusos.

## Cambiar el idioma

Abre **Settings & Keys → Language** y elige Español, English, हिन्दी o 简体中文. La preferencia se guarda en este navegador. El ajuste no traduce automáticamente las respuestas de los proveedores.

Consulta el [README en inglés](README.md) para la referencia completa de API, configuración y solución de problemas. Código fuente: [GitHub](https://github.com/UserAdityaKhawale/DualMind-AI).
