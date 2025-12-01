let db;

// Inicializar IndexedDB
function initDB() {
    return new Promise((resolve, reject) => {
        if (db) return resolve(); // Si ya está inicializada

        const request = indexedDB.open("miBD", 1);

        request.onupgradeneeded = (event) => {
            db = event.target.result;
            if (!db.objectStoreNames.contains("usuarios")) {
                const store = db.createObjectStore("usuarios", { keyPath: "usuario" });
                store.createIndex("usuario", "usuario", { unique: true });
            }
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve();
        };

        request.onerror = () => reject("No se pudo abrir la BD");
    });
}

// AGREGAR USUARIO
async function agregarUsuario(usuario, pass) {
    await initDB();
    return new Promise((resolve) => {
        const tx = db.transaction("usuarios", "readwrite");
        const store = tx.objectStore("usuarios");
        const req = store.add({ usuario, pass }); // Debe tener la propiedad "usuario"

        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false); // Usuario ya existe
    });
}

// OBTENER USUARIO
async function obtenerUsuario(usuario) {
    await initDB();
    return new Promise((resolve) => {
        const tx = db.transaction("usuarios", "readonly");
        const store = tx.objectStore("usuarios");
        const req = store.get(usuario);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
}

// REGISTRAR USUARIO
async function registrarUsuario(usuario, pass) {
    if (!usuario || !pass) return false;
    const existe = await obtenerUsuario(usuario);
    if (existe) return false;
    return await agregarUsuario(usuario, pass);
}

// LOGIN
async function login(usuario, pass) {
    if (!usuario || !pass) return false;
    const datos = await obtenerUsuario(usuario);
    if (!datos) return false;
    return datos.pass === pass;
}

// CERRAR SESIÓN
function cerrarSesion() {
    localStorage.removeItem("usuarioActivo");
    window.location.href = "login.html";
}
