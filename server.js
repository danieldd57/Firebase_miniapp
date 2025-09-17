// Importar las librerías necesarias
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Configuración necesaria para usar __dirname con ES Modules ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// -----------------------------------------------------------------

// Inicializar la aplicación de Express
const app = express();
const PORT = 3000; // Puedes usar el puerto que quieras

// Middleware para servir archivos estáticos (HTML, CSS, JS del cliente)
// Esto le dice a Express: "Cualquier archivo que se pida, búscalo en la carpeta actual"
app.use(express.static(path.join(__dirname, '/')));

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`¡Servidor iniciado! Abre tu navegador en http://localhost:${PORT}`);
});