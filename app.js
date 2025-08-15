// ====== TO'LDIRILADIGAN QISM ======
// Telegram bot token va chat_id
const BOT_TOKEN = "8033966374:AAG8ELfMv8Nv0IreQ5qQVbpr0_NSF9svrIA"; // masalan: 123456789:AA...
const CHAT_ID   = "7458332689";   // masalan: 123456789
// ==================================

// Mobil menyu
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
}

// Telefon maska (+998 (__) ___-__-__)
const phoneInput = document.getElementById('phone');
if (phoneInput) {
  phoneInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g,'');
    if (v.startsWith('998')) v = v; else if (v.startsWith('0')) v = '998' + v.slice(1);
    if (!v.startsWith('998')) v = '998' + v;
    v = v.slice(0,12);
    // format: +998 (xx) xxx-xx-xx
    const p1 = v.slice(0,3);      // 998
    const p2 = v.slice(3,5);      // xx
    const p3 = v.slice(5,8);      // xxx
    const p4 = v.slice(8,10);     // xx
    const p5 = v.slice(10,12);    // xx
    let out = `+${p1}`;
    if (p2) out += ` (${p2}`;
    if (p2 && p2.length===2) out += `)`;
    if (p3) out += ` ${p3}`;
    if (p4) out += `-${p4}`;
    if (p5) out += `-${p5}`;
    e.target.value = out;
  });
}

// Form validatsiya
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('status');
const submitBtn = document.getElementById('submitBtn');

function validateEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
function parsePhone(raw){
  const digits = raw.replace(/\D/g,'');
  // kutilgan: 998xxxxxxxxx (12 raqam)
  return digits.length === 12 ? `+${digits}` : null;
}

async function sendToTelegram(payload){
  const text =
`📩 Yangi murojaat
👤 Ism: ${payload.name}
📞 Telefon: ${payload.phone}
📧 Email: ${payload.email}
🎯 Maqsad: ${payload.purpose}
💬 Xabar: ${payload.message}
🕒 Vaqt: ${new Date().toLocaleString()}`;

  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({chat_id: CHAT_ID, text})
  });
  if (!res.ok) throw new Error('telegram_error');
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.className = 'status';

    const name = document.getElementById('name').value.trim();
    const phoneRaw = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const purpose = document.getElementById('purpose').value;
    const message = document.getElementById('message').value.trim();

    // front-end validatsiya
    const phone = parsePhone(phoneRaw);
    if (name.length < 3){ statusEl.textContent = 'Ism kamida 3 harf bo‘lsin.'; statusEl.classList.add('err'); return; }
    if (!phone){ statusEl.textContent = 'Telefon formati: +998 (xx) xxx-xx-xx'; statusEl.classList.add('err'); return; }
    if (!validateEmail(email)){ statusEl.textContent = 'Email noto‘g‘ri.'; statusEl.classList.add('err'); return; }
    if (!purpose){ statusEl.textContent = 'Maqsadni tanlang.'; statusEl.classList.add('err'); return; }
    if (message.length < 5){ statusEl.textContent = 'Xabar juda qisqa.'; statusEl.classList.add('err'); return; }

    // yuborish
    submitBtn.disabled = true; submitBtn.textContent = 'Yuborilmoqda…';
    try {
      await sendToTelegram({name, phone, email, purpose, message});
      statusEl.textContent = '✅ Xabaringiz yuborildi!';
      statusEl.classList.add('ok');
      form.reset();
    } catch(err){
      statusEl.textContent = '❌ Xabar yuborishda xatolik. Internet yoki token/chat_id ni tekshiring.';
      statusEl.classList.add('err');
    } finally {
      submitBtn.disabled = false; submitBtn.textContent = 'Yuborish';
    }
  });
}
