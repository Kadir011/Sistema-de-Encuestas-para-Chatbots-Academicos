# Diagramas

El README principal muestra estos diagramas como **imágenes SVG**, para que siempre se vean sin depender del visor de Mermaid de GitHub.
Cada `.svg` tiene al lado un archivo `.mmd` con su código fuente en Mermaid.

## Editar un diagrama

1. Edita el archivo `.mmd`.
2. Vuelve a generar el SVG de una de estas dos formas:
   - **Online:** pega el código en <https://mermaid.live> y usa *Actions → Download SVG* para reemplazar el archivo.
   - **Línea de comandos** (necesita Node.js):

     ```bash
     npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagrams/architecture.mmd -o docs/diagrams/architecture.svg -b white
     ```

     Para que las etiquetas se vean siempre en GitHub, genera el SVG sin etiquetas HTML pasando un archivo de configuración con `-c config.json`:

     ```json
     { "htmlLabels": false, "flowchart": { "htmlLabels": false } }
     ```
3. Sube el `.mmd` y el `.svg` en el mismo commit.

| Archivo | Sección del README |
|---|---|
| `architecture` | Arquitectura |
| `design-patterns` | Patrones de diseño |
| `survey-sequence` | Idempotencia y concurrencia |
| `insight-states` | Análisis personalizado con IA |
| `er-model` | Modelo de datos |
| `ci-pipeline` | Tests y CI |
