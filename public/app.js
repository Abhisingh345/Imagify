document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const loginNavBtn = document.getElementById('loginNavBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const userInfo = document.getElementById('userInfo');
  const userEmailTag = document.getElementById('userEmailTag');
  
  const authModal = document.getElementById('authModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const otpStep1 = document.getElementById('otpStep1');
  const otpStep2 = document.getElementById('otpStep2');
  const emailInput = document.getElementById('emailInput');
  const otpInput = document.getElementById('otpInput');
  const sendOtpBtn = document.getElementById('sendOtpBtn');
  const verifyOtpBtn = document.getElementById('verifyOtpBtn');
  const sentEmailTarget = document.getElementById('sentEmailTarget');
  const demoOtpAlert = document.getElementById('demoOtpAlert');

  const promptInput = document.getElementById('promptInput');
  const generateBtn = document.getElementById('generateBtn');
  const presetChips = document.querySelectorAll('.preset-chip');
  const statusMessage = document.getElementById('statusMessage');

  const placeholderState = document.getElementById('placeholderState');
  const resultState = document.getElementById('resultState');
  const generatedImage = document.getElementById('generatedImage');
  const imageOverlay = document.getElementById('imageOverlay');
  const resultPrompt = document.getElementById('resultPrompt');
  const downloadBtn = document.getElementById('downloadBtn');

  let activeStyle = 'photorealistic';
  let userAuthToken = localStorage.getItem('imagify_token');
  let userEmail = localStorage.getItem('imagify_email');

  // Initialize UI State
  updateAuthState();

  function updateAuthState() {
    if (userAuthToken && userEmail) {
      loginNavBtn.classList.add('hidden');
      userInfo.classList.remove('hidden');
      userEmailTag.textContent = userEmail;
    } else {
      loginNavBtn.classList.remove('hidden');
      userInfo.classList.add('hidden');
      userEmailTag.textContent = '';
    }
  }

  // Preset chip selection
  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      presetChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeStyle = chip.dataset.style;
    });
  });

  // Modal Open / Close
  loginNavBtn.addEventListener('click', () => {
    authModal.classList.remove('hidden');
    otpStep1.classList.remove('hidden');
    otpStep2.classList.add('hidden');
  });

  closeModalBtn.addEventListener('click', () => {
    authModal.classList.add('hidden');
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('imagify_token');
    localStorage.removeItem('imagify_email');
    userAuthToken = null;
    userEmail = null;
    updateAuthState();
    showStatus('Logged out successfully.', 'success');
  });

  // Step 1: Send OTP
  sendOtpBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }

    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = 'Sending OTP...';

    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = 'Send OTP Code';

      if (data.success) {
        sentEmailTarget.textContent = email;
        otpStep1.classList.add('hidden');
        otpStep2.classList.remove('hidden');

        if (data.demoOtp) {
          demoOtpAlert.classList.remove('hidden');
          demoOtpAlert.innerHTML = `🔑 <strong>Demo Mode OTP:</strong> ${data.demoOtp}`;
        } else {
          demoOtpAlert.classList.add('hidden');
        }
      } else {
        alert(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = 'Send OTP Code';
      alert('Network error while sending OTP.');
    }
  });

  // Step 2: Verify OTP
  verifyOtpBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    const otp = otpInput.value.trim();

    if (!otp || otp.length !== 6) {
      alert('Please enter a 6-digit OTP code.');
      return;
    }

    verifyOtpBtn.disabled = true;
    verifyOtpBtn.textContent = 'Verifying...';

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await response.json();
      verifyOtpBtn.disabled = false;
      verifyOtpBtn.textContent = 'Verify & Continue';

      if (data.success) {
        userAuthToken = data.token;
        userEmail = data.user.email;
        localStorage.setItem('imagify_token', userAuthToken);
        localStorage.setItem('imagify_email', userEmail);
        
        updateAuthState();
        authModal.classList.add('hidden');
        showStatus('Sign in successful! You can now generate images.', 'success');
      } else {
        alert(data.message || 'Invalid OTP code.');
      }
    } catch (err) {
      verifyOtpBtn.disabled = false;
      verifyOtpBtn.textContent = 'Verify & Continue';
      alert('Network error while verifying OTP.');
    }
  });

  // Generate Image
  generateBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();

    if (!userAuthToken) {
      authModal.classList.remove('hidden');
      return;
    }

    if (!prompt) {
      showStatus('Please describe the image you want to generate.', 'error');
      return;
    }

    hideStatus();
    placeholderState.classList.add('hidden');
    resultState.classList.remove('hidden');
    imageOverlay.classList.remove('hidden');

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userAuthToken}`
        },
        body: JSON.stringify({ prompt, style: activeStyle })
      });

      const data = await response.json();

      if (data.success) {
        generatedImage.src = data.data.imageUrl;
        resultPrompt.textContent = `Prompt: "${data.data.prompt}" (${activeStyle})`;
        downloadBtn.href = data.data.imageUrl;

        generatedImage.onload = () => {
          imageOverlay.classList.add('hidden');
        };
      } else {
        imageOverlay.classList.add('hidden');
        showStatus(data.message || 'Image generation failed.', 'error');
      }
    } catch (err) {
      imageOverlay.classList.add('hidden');
      showStatus('Network error while generating image.', 'error');
    }
  });

  function showStatus(msg, type) {
    statusMessage.textContent = msg;
    statusMessage.className = `status-banner ${type}`;
    statusMessage.classList.remove('hidden');
  }

  function hideStatus() {
    statusMessage.classList.add('hidden');
  }
});
