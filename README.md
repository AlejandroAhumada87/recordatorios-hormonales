# 🌸 Mi Tratamiento - Magdalena (PWA)

Esta es una aplicación web Progressive Web App (PWA) móvil, diseñada específicamente para **Magdalena** con el fin de monitorear y controlar su tratamiento médico de manera sumamente intuitiva, accesible y offline. 

La app cuenta con botones grandes, textos muy legibles y un flujo visual directo (un gran check verde cuando se toma el medicamento) para facilitar su uso a personas que no se manejan del todo bien con la tecnología.

---

## 🚀 Características Principales
- **Offline (100% Sin Internet):** Tras la primera carga, la app se almacena en la caché del celular mediante un Service Worker y funciona por completo sin datos ni Wi-Fi.
- **Instalable como App Móvil:** Gracias a su manifiesto PWA, se puede añadir directamente a la pantalla de inicio del teléfono como si fuera una aplicación nativa.
- **Tratamientos Especiales Automatizados:**
  - **Lenzetto:** Recordatorio diario a las 10:30 AM (con opción de abrir WhatsApp para enviar un aviso).
  - **Hidroferol:** Toma quincenal (cada 14 días) desde el 7 de Junio de 2026. Al terminar la caja (6 pastillas), la app muta automáticamente para mostrar "Vitamina D normal" todos los días en la mañana.
  - **Progestágeno:** Toma activa únicamente del día 1 al 12 de cada mes en la noche, iniciando el 1 de Julio de 2026.
- **Simulador de Tiempo:** Incluye un panel en Ajustes para cambiar la fecha de la aplicación para poder testear las transiciones de fecha futuras de Hidroferol y Progestágeno.

---

## 🛠️ Cómo Clonar y Ejecutar Localmente

### Requisitos previos
Solo necesitas un navegador web moderno (Chrome, Safari, Edge) y un editor de código o servidor local si quieres probarlo.

### Instrucciones
1. Abre tu terminal y clona este repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/recordatorios-hormonales.git
   ```
2. Accede a la carpeta del proyecto:
   ```bash
   cd recordatorios-hormonales
   ```
3. Para que el **Service Worker** y la **PWA** funcionen correctamente en un navegador, la aplicación debe servirse a través de un servidor web local (`http://localhost`). Puedes usar cualquiera de estas opciones sencillas:
   
   - **Si tienes Python instalado:**
     ```bash
     python3 -m http.server 8000
     ```
     Luego abre en tu navegador: `http://localhost:8000`
   
   - **Si tienes Node.js / NPM instalado:**
     ```bash
     npx serve
     ```
     O bien:
     ```bash
     npm install -g serve
     serve
     ```
   
   - **Si usas VS Code:**
     Instala la extensión **Live Server**, haz clic derecho sobre `index.html` y selecciona *Open with Live Server*.

---

## 🌐 Cómo Desplegar en GitHub Pages (Gratis)
Para que Magdalena pueda instalar la aplicación en su teléfono móvil con un enlace sencillo, puedes subir este proyecto a GitHub y activar **GitHub Pages**:

### Paso 1: Subir el proyecto a GitHub
1. Entra en tu cuenta de GitHub y crea un nuevo repositorio llamado `recordatorios-hormonales`. Déjalo como **Público** y no le agregues archivos de inicio (README, .gitignore ni licencia) porque ya los tienes localmente.
2. Abre la terminal en la carpeta de tu proyecto local y ejecuta los siguientes comandos para subir el código:
   ```bash
   # Inicializar git
   git init
   
   # Añadir los archivos
   git add .
   
   # Crear el primer commit
   git commit -m "Initial commit: PWA de recordatorios"
   
   # Renombrar rama principal
   git branch -M main
   
   # Vincular tu repositorio de GitHub (reemplaza por tu URL de GitHub)
   git remote add origin https://github.com/TU_USUARIO/recordatorios-hormonales.git
   
   # Subir los archivos
   git push -u origin main
   ```

### Paso 2: Activar GitHub Pages
1. Ve a la página de tu repositorio en GitHub.
2. Haz clic en la pestaña **Settings** (Configuración) en el menú superior.
3. En la barra lateral izquierda, busca la sección **Code and automation** y haz clic en **Pages**.
4. En la sección **Build and deployment**:
   - En **Source**, asegúrate de que esté seleccionado `Deploy from a branch`.
   - En **Branch**, selecciona la rama `main` (o `master`) y la carpeta `/ (root)`.
   - Haz clic en el botón **Save** (Guardar).
5. Espera de 1 a 2 minutos. GitHub generará un link de despliegue. Recarga la página y verás un mensaje arriba que dice: *"Your site is live at https://TU_USUARIO.github.io/recordatorios-hormonales/"*.

---

## 📱 Cómo Instalar en el Celular de Magdalena

Una vez desplegada en GitHub Pages, abre el enlace en el teléfono móvil de Magdalena:

### En Android (Google Chrome):
1. Entra al link de GitHub Pages desde Chrome.
2. Aparecerá un banner en la parte inferior que dice **"Añadir a la pantalla de inicio"** (Add to Home Screen). Pulsa en él.
3. Si no aparece el banner, pulsa los tres puntos de configuración arriba a la derecha en Chrome y selecciona **"Instalar aplicación"** o **"Añadir a pantalla de inicio"**.
4. ¡Listo! Aparecerá el icono coral de la app en su teléfono móvil y podrá abrirla sin internet.

### En iOS (iPhone - Safari):
1. Entra al link de GitHub Pages desde el navegador **Safari** (obligatorio en iPhone).
2. Pulsa el botón **Compartir** (el icono de un cuadrado con una flecha hacia arriba en la parte inferior).
3. Desplázate hacia abajo en la lista de opciones y selecciona **"Añadir a pantalla de inicio"** (Add to Home Screen).
4. Confirma el nombre y pulsa **Añadir**.
5. ¡Listo! Ya tendrá el acceso directo como una aplicación independiente en su pantalla de inicio.

---

## 📝 Notas del Desarrollador
- Los datos de tomas diarias de medicamentos se guardan en el **LocalStorage** del teléfono, por lo que nunca se borrarán a menos que se pulse el botón de *Restablecer Datos* en Ajustes o se borre la caché del navegador.
- En la pestaña **Ajustes**, encontrarás un simulador de fecha para probar el comportamiento de los días de Progestágeno y la mutación de la caja de Hidroferol en días simulados futuros sin tener que esperar meses reales.
