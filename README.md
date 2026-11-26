# Gestor de tareas

Aplicación web para registrar y consultar tareas. **React** presenta la interfaz, **FastAPI** recibe y valida las solicitudes, y **MySQL** conserva los datos aunque se reinicie el servidor.

## Funcionalidades

- Consulta las tareas guardadas al abrir la página.
- Registra una tarea con título de hasta 80 caracteres.
- Rechaza títulos vacíos o formados solo por espacios.
- Muestra el estado de carga, confirmaciones y errores.
- Mantiene el contador actualizado con las tareas recibidas.

## Tecnologías

- Python 3.10 o superior, FastAPI y Uvicorn
- MySQL Server 8 y PyMySQL
- React y Vite

## Estructura

```text
gestor_tareas/
├── backend/
│   ├── app/
│   │   ├── db.py          # Conexión a MySQL
│   │   ├── main.py        # Rutas de la API
│   │   └── schemas.py     # Validación y modelos
│   ├── .env.example       # Plantilla de configuración
│   ├── requirements.txt   # Dependencias de Python
│   └── schema.sql         # Base de datos y tabla
├── evidencias/            # Capturas de la verificación
└── frontend/              # Aplicación React con Vite
```

## Requisitos previos

Instala Python 3.10 o superior, Node.js con npm y MySQL Server 8. En Windows, estos pasos usan PowerShell y MySQL Workbench.

## 1. Configurar MySQL

1. Abre MySQL Workbench y conéctate a tu instancia local con una cuenta administradora.
2. Abre `backend/schema.sql`, ejecútalo y actualiza el panel **SCHEMAS**. Debe aparecer `gestor_tareas`.
3. Crea una cuenta de aplicación con acceso solo de lectura e inserción:

   ```sql
   CREATE USER 'gestor_app'@'127.0.0.1'
   IDENTIFIED BY 'ELIGE_TU_CLAVE';

   GRANT SELECT, INSERT ON gestor_tareas.tareas
   TO 'gestor_app'@'127.0.0.1';
   ```

   Si esa cuenta ya existe, no repitas `CREATE USER`. Usa la cuenta existente y asegúrate de que tenga los permisos indicados. Para cambiar su contraseña, ejecuta `ALTER USER` desde la sesión administradora.

4. Desde la raíz del proyecto, crea el archivo local de configuración:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

5. Abre `backend/.env` y escribe la contraseña elegida para `gestor_app` en `DB_PASSWORD`. No uses comillas ni compartas este archivo. Está excluido de Git.

La configuración debe tener esta forma:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=gestor_tareas
DB_USER=gestor_app
DB_PASSWORD=TU_CLAVE_LOCAL
```

## 2. Instalar e iniciar FastAPI

Abre una terminal en la raíz del proyecto y ejecuta:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Deja esta terminal abierta. La documentación interactiva de la API está en <http://127.0.0.1:8000/docs>. La ruta raíz `http://127.0.0.1:8000/` no está definida; para probar la API usa `/docs` o `/api/tareas`.

## 3. Instalar e iniciar React

Abre una segunda terminal en la raíz del proyecto y ejecuta:

```powershell
cd frontend
npm install
npm run dev
```

Abre en el navegador la dirección que muestre Vite, normalmente <http://localhost:5173>. El proxy de desarrollo envía las solicitudes `/api` a FastAPI en el puerto 8000.

## Rutas de la API

| Método | Ruta | Resultado |
| --- | --- | --- |
| `GET` | `/api/tareas` | Devuelve las tareas ordenadas por ID. |
| `POST` | `/api/tareas` | Guarda una tarea y responde `201` con su ID. |

Ejemplo del cuerpo para `POST /api/tareas`:

```json
{
  "titulo": "Conectar React"
}
```

Un título compuesto solo por espacios responde `422`. La aplicación recorta los espacios antes de guardar el título.

## Verificación manual

1. En <http://127.0.0.1:8000/docs>, ejecuta `GET /api/tareas` y confirma que responde `200`.
2. Ejecuta `POST /api/tareas` con `{"titulo":"Probar la API"}`. Debe responder `201` e incluir el ID creado.
3. Prueba `POST` con `{"titulo":"   "}`. Debe responder `422`.
4. Abre React y agrega una tarea. Debe aparecer en la lista y actualizar el contador.
5. En las herramientas del navegador, revisa que `POST /api/tareas` responda `201`.
6. Reinicia FastAPI, recarga React y confirma que las tareas siguen visibles.
7. En Workbench, comprueba los registros:

   ```sql
   SELECT id, titulo FROM gestor_tareas.tareas ORDER BY id;
   ```

8. Opcionalmente, detén FastAPI y recarga React para ver el mensaje de error; vuelve a iniciarlo y recarga para recuperar la lista.

Las capturas de interfaz y de MySQL están en `evidencias/`.

## Solución de problemas

- **`Access denied`:** verifica `DB_USER`, `DB_PASSWORD`, el host `127.0.0.1` y los permisos de `gestor_app`.
- **No conecta a MySQL:** confirma que el servicio MySQL esté activo y que `DB_PORT` sea correcto.
- **No se pudo cargar la lista:** confirma que FastAPI siga activo en el puerto 8000 y que Vite tenga el proxy configurado.
- **Falta una variable de entorno:** confirma que `backend/.env` existe y contiene las cinco variables indicadas.

## Seguridad

No guardes contraseñas reales en el repositorio. `backend/.env` y los entornos generados están excluidos mediante `.gitignore`; comparte o entrega `backend/.env.example` como plantilla.
