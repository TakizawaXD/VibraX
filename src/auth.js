import { app } from './firebase.js';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, onAuthStateChanged, signOut } from 'firebase/auth';

const auth = getAuth(app);

// Check auth state to redirect based on page
onAuthStateChanged(auth, (user) => {
  const path = window.location.pathname;
  const isAuthPage = path.includes('login.html') || path.includes('register.html');
  
  if (user) {
    if (isAuthPage) {
      window.location.href = '/';
    } else {
      // Update UI with user info if in main app
      const usernameEl = document.getElementById('current-username');
      if (usernameEl) {
        usernameEl.textContent = user.displayName || user.email.split('@')[0];
      }
    }
  } else {
    // Exclude root and empty if we strictly want only auth users, 
    // but the root '/' usually triggers index.html in Vite.
    if (!isAuthPage) {
      window.location.href = './login.html';
    }
  }
});

// Setup forms
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const errorMsg = document.getElementById('error-msg');

function showError(msg) {
  if (errorMsg) {
    // simple translation map for common errors
    if(msg.includes('invalid-credential') || msg.includes('user-not-found') || msg.includes('wrong-password')) {
        msg = 'Credenciales inválidas.';
    } else if (msg.includes('email-already-in-use')) {
        msg = 'El correo ya está en uso.';
    } else if (msg.includes('weak-password')) {
        msg = 'La contraseña es muy débil. Debe tener al menos 6 caracteres.';
    }
    
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
  }
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = loginForm.querySelector('button');
    btn.textContent = 'Iniciando...';
    btn.disabled = true;
    errorMsg.style.display = 'none';

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle redirection
    } catch (error) {
      showError('Error: ' + error.code);
      btn.textContent = 'Iniciar Sesión';
      btn.disabled = false;
    }
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Extrayendo campos mejorados
    const firstname = document.getElementById('firstname').value.trim();
    const lastname = document.getElementById('lastname').value.trim();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const dob = document.getElementById('dob').value;
    const gender = document.getElementById('gender').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const terms = document.getElementById('terms').checked;

    const btn = registerForm.querySelector('button');
    errorMsg.style.display = 'none';

    // Validaciones extra
    if (password !== confirmPassword) {
      showError('Error: Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      showError('Error: La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (!terms) {
      showError('Error: Debes aceptar los Términos y Condiciones de VibraX.');
      return;
    }

    btn.textContent = 'Creando Cuenta VIP...';
    btn.disabled = true;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Actualizamos el perfil usando el "Nickname" o Username designado por el usuario
      await updateProfile(userCredential.user, { displayName: username });
      
      // En una arquitectura real, aquí guardaríamos firstname, lastname, dob, etc en Firestore:
      // await setDoc(doc(db, "users", userCredential.user.uid), {
      //    firstname, lastname, username, dob, gender, createdAt: new Date()
      // });

      window.location.href = '/';
    } catch (error) {
      showError('Error: ' + error.code);
      btn.textContent = 'Completar Registro';
      btn.disabled = false;
    }
  });
}

export const logoutUser = async () => {
    await signOut(auth);
};

// attach to window for easy access in html
window.logoutUser = logoutUser;
