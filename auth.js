// --- Auto-detect Supabase session (handles Google OAuth callback) ---
(async function checkOAuthSession() {
  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    try {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (session && session.user) {
        const user = session.user;
        const profile = {
          name: user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0],
          username: user.user_metadata?.username || user.email.split('@')[0],
          email: user.email,
          avatar: user.user_metadata?.avatar_url || null,
          isSupabase: true
        };
        localStorage.setItem('currentUser', JSON.stringify(profile));
        window.location.href = 'index.html';
        return; // Stop executing the rest of auth.js
      }
    } catch (err) {
      // Silent fail
    }
  }
})();

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const forgotForm = document.getElementById('forgot-form');
const subtitle = document.getElementById('auth-subtitle');
const visTitle = document.getElementById('visual-title');
const visDesc = document.getElementById('visual-desc');

function switchForm(formToShow, subtitleKey, titleKey, descKey) {
  loginForm.classList.remove('active');
  registerForm.classList.remove('active');
  forgotForm.classList.remove('active');
  
  formToShow.classList.add('active');
  subtitle.setAttribute('data-i18n', subtitleKey);
  
  if(titleKey) visTitle.setAttribute('data-i18n', titleKey);
  if(descKey) visDesc.setAttribute('data-i18n', descKey);
  
  if (typeof switchLanguage === 'function') {
    switchLanguage(currentLang);
  }
}

document.getElementById('btn-show-register').addEventListener('click', () => {
  switchForm(registerForm, 'auth_subtitle_register', 'auth_title_register', 'auth_desc_register');
});

document.getElementById('btn-show-forgot').addEventListener('click', () => {
  switchForm(forgotForm, 'auth_subtitle_forgot', 'auth_title_forgot', 'auth_desc_forgot');
});

document.getElementById('btn-show-login-from-reg').addEventListener('click', () => {
  switchForm(loginForm, 'auth_subtitle_login', 'auth_title_join', 'auth_desc_join');
});

document.getElementById('btn-show-login-from-forgot').addEventListener('click', () => {
  switchForm(loginForm, 'auth_subtitle_login', 'auth_title_join', 'auth_desc_join');
});

// --- Auth Logic ---

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const identifier = document.getElementById('login-identifier').value.trim();
  const password = document.getElementById('login-password').value;
  
  const result = await DbService.login(identifier, password);
  
  if (result.success) {
    // Transition to success card
    loginForm.classList.remove('active');
    document.querySelector('.auth-header').style.display = 'none';
    
    const prefix = (translations[currentLang] && translations[currentLang]['auth_success_msg_prefix']) || "Welcome back, ";
    const suffix = (translations[currentLang] && translations[currentLang]['auth_success_msg_suffix']) || ".";
    document.getElementById('success-user-msg').innerText = prefix + result.user.name + suffix;
    
    document.getElementById('success-card').style.display = 'flex';
  } else {
    Swal.fire({
      icon: 'error',
      title: 'خطأ!',
      text: 'بيانات الدخول غير صحيحة. حاول مرة أخرى.',
      confirmButtonText: 'حسناً',
      confirmButtonColor: 'var(--primary)'
    });
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  
  const result = await DbService.register(name, username, email, password);
  
  if (result.success) {
    // Transition to success card
    registerForm.classList.remove('active');
    document.querySelector('.auth-header').style.display = 'none';
    
    const prefix = (translations[currentLang] && translations[currentLang]['auth_success_msg_prefix']) || "Welcome back, ";
    const suffix = (translations[currentLang] && translations[currentLang]['auth_success_msg_suffix']) || ".";
    document.getElementById('success-user-msg').innerText = prefix + result.user.name + suffix;
    
    document.getElementById('success-card').style.display = 'flex';
  } else {
    Swal.fire({
      icon: 'warning',
      title: 'تنبيه!',
      text: result.error || 'البريد الإلكتروني أو اسم المستخدم مسجل مسبقاً.',
      confirmButtonText: 'حسناً',
      confirmButtonColor: 'var(--primary)'
    });
  }
});

document.getElementById('btn-enter-dashboard').addEventListener('click', () => {
  window.location.href = 'index.html';
});

forgotForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value.trim();
  
  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/auth.html',
      });
      if (error) throw error;
      
      Swal.fire({
        icon: 'success',
        title: 'تم الإرسال!',
        text: 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.',
        confirmButtonText: 'حسناً',
        confirmButtonColor: '#10b981'
      }).then(() => {
        switchForm(loginForm, 'auth_subtitle_login', 'auth_title_join', 'auth_desc_join');
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'خطأ!',
        text: err.message || 'فشل إرسال رابط استعادة كلمة المرور.',
        confirmButtonText: 'حسناً',
        confirmButtonColor: 'var(--primary)'
      });
    }
  } else {
    Swal.fire({
      icon: 'warning',
      title: 'تنبيه!',
      text: 'اتصال Supabase غير مهيأ بعد.',
      confirmButtonText: 'حسناً',
      confirmButtonColor: 'var(--primary)'
    });
  }
});

// --- Toggle Password Visibility ---
document.querySelectorAll('.password-toggle-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const input = btn.previousElementSibling;
    const eyeOpen = btn.querySelector('.eye-open');
    const eyeClosed = btn.querySelector('.eye-closed');
    
    if (input.type === 'password') {
      input.type = 'text';
      eyeOpen.style.display = 'none';
      eyeClosed.style.display = 'block';
    } else {
      input.type = 'password';
      eyeOpen.style.display = 'block';
      eyeClosed.style.display = 'none';
    }
  });
});

// --- 3D Interactive Card Tilt ---
const card = document.querySelector('.visual-glass-card');
const visualSide = document.querySelector('.auth-visual-side');

if (card && visualSide) {
  visualSide.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cardX = rect.left + rect.width / 2;
    const cardY = rect.top + rect.height / 2;
    const mouseX = e.clientX - cardX;
    const mouseY = e.clientY - cardY;
    
    const angleX = -(mouseY / (window.innerHeight / 2)) * 12;
    const angleY = (mouseX / (window.innerWidth / 2)) * 12;
    
    card.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.transition = 'transform 0.1s ease';
  });
  
  visualSide.addEventListener('mouseleave', () => {
    card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  });
}

// --- Google Sign In Handler ---
const googleLoginBtn = document.getElementById('btn-google-login');
if (googleLoginBtn) {
  googleLoginBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    if (typeof supabaseClient !== 'undefined' && supabaseClient) {
      try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin + '/index.html',
          },
        });
        if (error) throw error;
      } catch (err) {
        console.error('Google login failed:', err.message);
        Swal.fire({
          icon: 'error',
          title: 'خطأ!',
          text: err.message || 'فشل تسجيل الدخول بواسطة جوجل.',
          confirmButtonText: 'حسناً',
          confirmButtonColor: 'var(--primary)'
        });
      }
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'تنبيه!',
        text: 'اتصال Supabase غير مهيأ بعد. تسجيل الدخول بجوجل يتطلب ربط قاعدة البيانات.',
        confirmButtonText: 'حسناً',
        confirmButtonColor: 'var(--primary)'
      });
    }
  });
}
