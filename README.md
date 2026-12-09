# SIGES - Sistema de Gestión Institucional Inteligente

Este proyecto forma parte del trabajo colaborativo de InnovaLab para el desarrollo del Sistema de Gestión Institucional Inteligente del Centro de Simulación.

Permite gestionar espacios, reservas, recursos y equipos del Centro de Simulación. Está compuesto por una aplicación web frontend y un backend que administra la lógica del sistema y el acceso a los datos.

## Estructura del repositorio

```text
sgi-cs/
├── backend/
│   └── Código del servidor y API
├── frontend/
│   └── Código de la aplicación web
└── README.md
```

## Tecnologías utilizadas

### Frontend
- React
- JavaScript
- HTML
- CSS
- Vite

### Backend
- Python 3.13
- Django
- Django REST Framework
- PostgreSQL

## Funcionalidades

### Frontend

La aplicación web cuenta con las siguientes funcionalidades:

- Inicio de sesión.
- Panel principal de gestión.
- Visualización de espacios.
- Gestión de reservas.
- Gestión de recursos y equipos.
- Navegación entre módulos.

### Backend

El backend proporciona una API para gestionar la información y las operaciones del sistema.

Entre sus funcionalidades se encuentran:

- Autenticación y gestión de usuarios.
- Administración de roles y permisos.
- Gestión de aulas y espacios.
- Administración de categorías y equipamiento.
- Gestión de reservas y sus estados.
- Asociación de usuarios y participantes a las reservas.
- Validaciones de fechas, horarios y disponibilidad.
- Asignación de aulas y equipos.
- Gestión de asistencia de participantes.
- Automatización de estados de reservas según sus horarios.

Para conocer más detalles sobre la API, sus permisos y sus funcionalidades, consultá la documentación disponible en `backend/docs/`.

Los endpoints de indicadores, las reglas de alertas y la consolidación histórica
se describen en [Reportes y alertas](backend/docs/REPORTES_Y_ALERTAS.md).

## Publicación en Render

El archivo [render.yaml](render.yaml) define el sitio React, la API Django con
Gunicorn y PostgreSQL 18. Para desarrollo local, Vite sigue enviando las
solicitudes de `/api` al backend local. En Render, el sitio se compila con la
URL pública de la API que le asigna la plataforma.

### Activación desde la cuenta del Centro

1. Una vez aprobados la contratación y el envío del código, conectar a Render
   el repositorio y la rama que contenga esta configuración. En el workspace
   institucional Pro, elegir **New → Blueprint** y revisar el plan antes de
   aplicarlo. La API usa 1 CPU y 2 GB de RAM. PostgreSQL usa 1 GB de RAM y
   5 GB de disco, con acceso por red privada. Ambos están configurados en
   Virginia. Si Infraestructura requiere otra región, cambiar ambos valores
   de `region` antes de crear los servicios.
2. En `CORS_ALLOWED_ORIGINS`, indicar el origen HTTPS del frontend, sin ruta
   ni barra final. El nombre solicitado daría
   `https://e28-siges-centro-web.onrender.com` si está disponible. Aplicar el
   Blueprint inicia el primer despliegue y el uso de recursos pagos.
3. Comprobar en el panel la URL real del sitio. Si Render asignó otro nombre,
   actualizar `CORS_ALLOWED_ORIGINS` en la API y volver a desplegarla. Para
   admitir también el dominio propio del Centro, separar los orígenes con comas.
   Si se agrega un dominio propio a la API, incluir ese hostname en
   `DJANGO_ALLOWED_HOSTS`. Las credenciales de PostgreSQL y la clave de Django
   se asignan desde el Blueprint.
4. En la consola del servicio de la API, ejecutar `python manage.py createsuperuser`
   para crear la primera cuenta administradora. Las migraciones se aplican antes
   de iniciar cada versión. La instalación nueva empieza con los roles y los
   estados de reserva iniciales. El inventario y los usuarios del Centro se
   cargan por separado.
5. Comprobar que `/healthz/` en la API responda HTTP 204. Desde la web, abrir
   directamente `/reservas`, iniciar sesión, registrar una reserva de prueba,
   asignarle un aula y solicitar un equipo. Recargar la página y verificar los
   datos guardados. Probar además una consulta desde el chat con el dominio
   definitivo del sitio. El asistente usa un servicio de n8n que se aloja por
   separado. Antes de cargar datos institucionales, verificar la
   recuperación de una copia de PostgreSQL en una base separada.

Las publicaciones posteriores son manuales. Si una versión cambia el contrato
de la API, coordinar el despliegue del backend y del sitio. Las variables de
Vite se incorporan durante la compilación, por lo que un cambio de URL de la
API requiere volver a compilar el sitio.

## Instalación y ejecución

### Backend

Requisitos:

- Python 3.13.
- PostgreSQL instalado y funcionando.
- Una base de datos PostgreSQL creada para el proyecto.

Desde la raíz del repositorio, ejecutá en PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Configurá el archivo `.env` con las credenciales de PostgreSQL y una clave secreta propia.

Podés generar una clave secreta ejecutando:

```powershell
.\.venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Luego ejecutá las migraciones y creá un superusuario:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
```

Para iniciar el servidor de desarrollo:

```powershell
.\.venv\Scripts\python.exe manage.py runserver
```

El comando `migrate` crea los roles iniciales `ADMIN` y `COORDINACION`. El comando `createsuperuser` permite crear una cuenta administradora con el rol `ADMIN`.

No se incluyen cuentas ni contraseñas predeterminadas.

Direcciones disponibles:

- API: http://127.0.0.1:8000/api/
- Administración de Django: http://127.0.0.1:8000/admin/

### Frontend

Requisitos:

- Node.js.
- npm.

Desde la raíz del repositorio, ejecutá:

```powershell
cd frontend
npm install
npm run dev
```

Vite iniciará el servidor de desarrollo y mostrará en la terminal la dirección local para acceder a la aplicación web.

## Verificación del backend

Para ejecutar las pruebas y verificaciones del backend, ingresá primero a la carpeta `backend`.

En PowerShell:

```powershell
.\.venv\Scripts\python.exe manage.py test --settings=config.test_settings
.\.venv\Scripts\python.exe manage.py check --settings=config.test_settings
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run --settings=config.test_settings
```

Las pruebas utilizan SQLite en memoria, una base de datos independiente que se destruye al finalizar. La configuración habitual del proyecto utiliza PostgreSQL.

Para ejecutar las pruebas utilizando PostgreSQL, podés ejecutar:

```powershell
python manage.py test
```
 
En ese caso, el usuario de base de datos debe tener permisos para crear la base de datos de pruebas.
