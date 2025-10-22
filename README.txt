Proyecto: colegio (diseño bonito con Tailwind)

Estructura:
- backend/: API Node.js + Express + SQLite
- frontend/: React + Tailwind

Requisitos:
- Node.js (v16+ recomendado)
- npm

Instrucciones:

1) Backend
--------------
cd backend
npm install
npm start
# El servidor escuchará en http://localhost:4000

2) Frontend
--------------
cd frontend
npm install
# Si no tienes tailwind instalado globalmente, npx will handle it.
npx tailwindcss init -p
npm start
# La app abre en http://localhost:3000

Notas:
- La base de datos SQLite se creará automáticamente en backend/database.db
- Si necesitas cambiar la URL del backend, edita REACT_APP_API_URL en el entorno o las constantes en src/utils/api.js
