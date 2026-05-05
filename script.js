// script.js
// TOTP (Google/Microsoft Authenticator) demo using otplib & QRCode.js
// NOTE: Client‑side demo – in production generate/store secret on the server.

// Verify that required libraries are loaded
if (!window.otplib) {
  console.error('otplib library not loaded.');
}
if (!window.QRCode) {
  console.error('QRCode library not loaded.');
}

// UI elements
const loginForm     = document.getElementById('loginForm');
const generateQRBtn = document.getElementById('generateQRBtn');
const verifyTotpBtn = document.getElementById('verifyTotpBtn');
const qrContainer   = document.getElementById('qrContainer');
const totpSection   = document.getElementById('totpSection');
const statusDiv     = document.getElementById('status');

let generatedSecret = null; // Base32 secret for this session

function setStatus(message, isError = false) {
  statusDiv.textContent = message;
  statusDiv.style.color = isError ? '#ff6b6b' : 'var(--primary-green)';
}

// Simple validation: accept proper email or alphanumeric username (3‑30 chars)
function isValidUsername(username) {
  const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/; // requires a dot in domain
  const userPattern  = /^[a-zA-Z0-9_.-]{3,30}$/;
  return emailPattern.test(username) || userPattern.test(username);
}

// --------- Step 1: Username/Password (placeholder) ---------
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value; // not used in demo

  if (!isValidUsername(username)) {
    setStatus('Invalid username – please enter a valid email or name.', true);
    return;
  }

  // In real app, send {username, password} to backend here.
  setStatus(`User ${username} authenticated – set up 2FA below.`);
  totpSection.style.display = 'block'; // reveal QR generation & code entry
});

// --------- Step 2: Generate QR for Authenticator ---------
generateQRBtn.addEventListener('click', () => {
  if (!window.otplib) {
    setStatus('otplib not available – cannot generate secret.', true);
    return;
  }
  if (!window.QRCode) {
    setStatus('QRCode library not available – cannot render QR.', true);
    return;
  }

  // Create fresh secret for this session
  generatedSecret = otplib.authenticator.generateSecret();
  const username = document.getElementById('username').value || 'user';
  const otpauthUrl = otplib.authenticator.keyuri(username, 'AIsec', generatedSecret);
  console.log('Generated otpauth URL:', otpauthUrl);

  // Render QR code
  qrContainer.innerHTML = '';
  QRCode.toCanvas(otpauthUrl, { width: 200 }, (err, canvas) => {
    if (err) {
      console.error('QR generation error:', err);
      setStatus('Failed to generate QR code.', true);
      return;
    }
    qrContainer.appendChild(canvas);
    // Ensure container is visible
    qrContainer.style.display = 'flex';
    setStatus('Scan the QR with your Authenticator app and enter the 6‑digit code.');
  });
});

// --------- Step 3: Verify TOTP code ---------
verifyTotpBtn.addEventListener('click', () => {
  if (!generatedSecret) {
    setStatus('Generate the QR code first!', true);
    return;
  }
  const code = document.getElementById('totpCode').value.trim();
  const isValid = otplib.authenticator.check(code, generatedSecret);
  if (isValid) {
    setStatus(`Success! Welcome, ${document.getElementById('username').value}`);
    // TODO: send secret to backend for persistent 2FA registration
    totpSection.style.display = 'none';
    loginForm.style.display = 'none';
  } else {
    setStatus('Invalid code – please try again.', true);
  }
});

// Initial UI state
setStatus('Enter your credentials to begin.');
