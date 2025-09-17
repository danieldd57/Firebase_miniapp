import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, where, doc, updateDoc, deleteDoc, setDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDNq_XJrHWs5Xr4D7xTkCVcaOPRX73spHw",
  authDomain: "miniapp-d2ea2.firebaseapp.com",
  projectId: "miniapp-d2ea2",
  storageBucket: "miniapp-d2ea2.firebasestorage.app",
  messagingSenderId: "1038367918163",   
  appId: "1:1038367918163:web:cbc75598db954963455ea6"
};


// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const authError = document.getElementById('auth-error');

const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');
const logoutButton = document.getElementById('logout-button');

const createNoteForm = document.getElementById('create-note-form');
const notesContainer = document.getElementById('notes-container');
const userEmailSpan = document.getElementById('user-email');

let currentUserId = null;

//==== Lógica de Autentificación ====

// Observador del estado de autenticación
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Usuario ha iniciado sesión
        currentUserId = user.uid;
        userEmailSpan.textContent = user.email;
        authSection.classList.add('hide');
        appSection.classList.remove('hide');
        getNotes(currentUserId);
    } else {
        // Usuario no ha iniciado sesión
        currentUserId = null;
        authSection.classList.remove('hide');
        appSection.classList.add('hide');
        notesContainer.innerHTML = ''; // Limpiar notas si cierra sesión
    }
});

// Registro de nuevos usuarios (MODIFICADO)
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = signupForm['signup-email'].value;
    const password = signupForm['signup-password'].value;
    authError.textContent = '';

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        console.log("Usuario registrado:", user);

        await setDoc(doc(db, "users", user.uid), {
            email: user.email,
            createdAt: serverTimestamp()
        });
        signupForm.reset();
    } catch (error) {
        console.error("Error al registrar:", error.message);
        authError.textContent = "Error al registrar: " + error.message;
    }
});

// Inicio de sesión de usuarios existentes
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = loginForm['login-email'].value;
    const password = loginForm['login-password'].value;
    authError.textContent = ''; // Limpiar errores previos

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Usuario autenticado:", userCredential.user);
        loginForm.reset();
    } catch (error) {
        console.error("Error al iniciar sesión:", error.message);
        authError.textContent = "Error al iniciar sesión: " + error.message;
    }
});

// Cerrar sesión
logoutButton.addEventListener('click', async () => {
    try {
        await signOut(auth);
        console.log("Sesión cerrada");
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
    }
});


//==== Lógica de Firestore (CRUD) ====

// CREATE: Crear una nueva nota
createNoteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = createNoteForm['note-title'].value;
    const content = createNoteForm['note-content'].value;

    // Validacion ---
    console.log("=====================================");
    console.log("Disparado el evento para crear nota...");
    console.log("Valor de currentUserId en este momento:", currentUserId);
    console.log("Datos que se intentarán guardar:", {
        title: title,
        content: content,
        userId: currentUserId
    });
    console.log("=====================================");
  
    // PASO 2: Verificamos si el ID es nulo y damos un error claro
    if (!currentUserId) {
        console.error("¡ACCIÓN DETENIDA! No se puede guardar la nota porque 'currentUserId' es nulo. El usuario podría no estar completamente autenticado todavía.");
        alert("Error: No se ha podido verificar tu sesión. Por favor, recarga la página e intenta de nuevo.");
        return; // Detiene la ejecución de la función aquí
    }

    // PASO 3: El bloque try/catch para ver el error de Firebase
    try {
        const docRef = await addDoc(collection(db, "notas"), {
            title: title,
            content: content,
            userId: currentUserId // Vincula la nota al usuario actual
        });
        
        console.log("¡ÉXITO! Nota guardada en Firestore con el ID:", docRef.id);
        createNoteForm.reset();
        getNotes(currentUserId); // Refresca la lista de notas

    } catch (error) {
        console.error("¡ERROR DE FIREBASE AL INTENTAR GUARDAR!", error);
        alert("Error de permisos al guardar la nota. Revisa la consola (F12) para más detalles.");
    }
});

// READ: Obtener y mostrar las notas del usuario
const getNotes = async (userId) => {
    notesContainer.innerHTML = '';
    const q = query(collection(db, "notas"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
        renderNote(doc);
    });
};

// Función auxiliar para renderizar una nota en el DOM (CORREGIDA)
const renderNote = (noteDoc) => { 
    const data = noteDoc.data();  
    const docId = noteDoc.id;      

    const noteDiv = document.createElement('div');
    noteDiv.className = 'note-card';
    noteDiv.innerHTML = `
        <h3>${data.title}</h3>
        <p>${data.content}</p>
        <button class="update-btn">Actualizar</button>
        <button class="delete-btn">Eliminar</button>
    `;

    // UPDATE: Botón para actualizar la nota
    noteDiv.querySelector('.update-btn').addEventListener('click', async () => {
        const newTitle = prompt("Nuevo título:", data.title);
        const newContent = prompt("Nuevo contenido:", data.content);

        if (newTitle !== null && newContent !== null) {
            const noteRef = doc(db, "notas", docId);
            await updateDoc(noteRef, {
                title: newTitle,
                content: newContent
            });
            getNotes(currentUserId); // Refresca la lista
        }
    });

    // DELETE: Botón para eliminar la nota
    noteDiv.querySelector('.delete-btn').addEventListener('click', async () => {
        if (confirm("¿Estás seguro de que quieres eliminar esta nota?")) {
            await deleteDoc(doc(db, "notas", docId));
            getNotes(currentUserId); // Refresca la lista
        }
    });

    notesContainer.appendChild(noteDiv);
};