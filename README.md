# Proyecto EduCam
Este es un proyecto escolar de Cecytem plantel Villa Victoria,
realizamos un sitio web donde contamos con un backend de node,
un chatbot de IA y una base de datos Postgres SQL de supabase.

# Pasos necesarios
- El archivo .env con las siguientes variables en node-server
    - PORT=3000
    - NODE_ENV=producción o local
    - APP_SECRET_KEY=una clave unica secreta para la app
    - GEMINI_API_KEY=una clave API de Google AI studio
    - SUPABASE_URL=una url de base de datos de supabase
    - SUPABASE_PUBLISHABLE_KEY=La publishable key de supabase

- Crear la base de datos en supabase con el archivo database.sql
- Cambiar los fetchs de http://localhost:puerto/path a fetch("/api/path");
- Crear una subcarpeta uploads en node-server
- Crear el servidor con el docker-compose.yml

# Integrantes de equipo
- André-Wireframe
- Nrs Hazel
- Zuleyma Star
- Mextli Ximena
- Ulises 