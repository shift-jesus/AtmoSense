# AtmoSense - Simulación de Calidad del Aire

**AtmoSense** es una aplicación web desarrollada con **Spring Boot** y **JavaScript** que simula en tiempo real la dispersión de contaminantes en el corredor industrial de Mamonal, Cartagena, utilizando un modelo de pluma gaussiana.

La plataforma ofrece una interfaz de usuario interactiva para visualizar cómo varían las concentraciones de contaminantes en un mapa 2D de la zona, permitiendo a los usuarios ajustar coordenadas y ver al instante los niveles de peligrosidad.

## Características Principales

- **Simulación en Tiempo Real**: Calcula la dispersión de contaminantes usando el modelo matemático de pluma gaussiana.
- **Visualización 2D Interactiva**: Muestra un mapa de calor (heatmap) de la concentración sobre un mapa real del área de Mamonal, actualizado en tiempo real al ajustar la altura (coordenada Z).
- **Parámetros Fijos y Editables**:
    - **Editables**: Coordenadas `(x, y, z)` para seleccionar un punto de interés.
    - **Fijos**: Parámetros del modelo de emisión (`A=100`, `k=0.1`, `m=0.1`).
- **Interpretación de Peligrosidad**: Clasifica la concentración en niveles (Bajo, Moderado, Peligroso, Muy Peligroso) con mensajes claros y en español.
- **Historial de Simulaciones**: Guarda cada simulación en una base de datos **SQLite** y permite consultar y volver a visualizar resultados anteriores.
- **API RESTful**: Expone endpoints para ejecutar simulaciones (`/api/simulate`) y consultar el historial (`/api/history`).
- **Frontend Moderno**: Interfaz de usuario responsive con diseño *glassmorphism* y partículas animadas para una experiencia visual atractiva.

## Tecnologías Utilizadas

- **Backend**:
    - Java 17
    - Spring Boot 3
    - Spring Web
    - Spring JDBC
    - SQLite-JDBC
- **Frontend**:
    - HTML5
    - CSS3 (con Glassmorphism y animaciones)
    - JavaScript (Vanilla JS)
    - Plotly.js (para la visualización de datos)
- **Build Tool**:
    - Maven

## Cómo Ejecutar el Proyecto

### Prerrequisitos

- JDK 17 o superior.
- Apache Maven 3.6 o superior.
- Un navegador web moderno (Chrome, Firefox, Edge).

### Pasos para la Ejecución

1.  **Clonar el Repositorio**:
    ```bash
    git clone <URL-DEL-REPOSITORIO>
    cd AtmoSense.Offi
    ```

2.  **(Opcional) Colocar el Mapa de Fondo**:
    Para una mejor experiencia visual, coloque una imagen llamada `mamonal_map.png` en la siguiente ruta:
    ```
    src/main/resources/static/images/mamonal_map.png
    ```
    Si la imagen no se encuentra, la aplicación funcionará igualmente, mostrando solo el mapa de calor.

3.  **Ejecutar con Maven**:
    Abra una terminal en la raíz del proyecto y ejecute el siguiente comando:
    ```bash
    mvn spring-boot:run
    ```
    El servidor se iniciará y la base de datos `atmosense.db` se creará automáticamente en el directorio raíz del proyecto.

4.  **Acceder a la Aplicación**:
    Abra su navegador y vaya a la siguiente dirección:
    [http://localhost:8080](http://localhost:8080)

## API Endpoints

### Ejecutar una Simulación

- **Endpoint**: `POST /api/simulate`
- **Descripción**: Recibe las coordenadas y los parámetros del modelo, ejecuta la simulación y devuelve el resultado completo.
- **Cuerpo de la Petición (JSON)**:
  ```json
  {
    "x": 2.0,
    "y": 1.5,
    "z": 0.5,
    "A": 100.0,
    "k": 0.1,
    "m": 0.1
  }
  ```
- **Respuesta (JSON)**:
  ```json
  {
    "id": 1,
    "timestamp": "2023-10-27T10:30:00.123456",
    "x": 2.0,
    "y": 1.5,
    // ... otros campos ...
    "concentration": 57.34,
    "interpretation": "PELIGROSO. Concentración elevada..."
  }
  ```

### Obtener Historial

- **Endpoint**: `GET /api/history`
- **Descripción**: Devuelve una lista de todas las simulaciones guardadas, ordenadas de la más reciente a la más antigua.
- **Respuesta (JSON)**: Un array de objetos `SimulationResult`.
  ```json
  [
    { "id": 2, ... },
    { "id": 1, ... }
  ]
  ```
