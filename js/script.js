/* ==========================================================================
   MAIN JAVASCRIPT — ROYAL PURPLE & GOLD EDITION
   DIES MAULIDIYAH RACANA AL-FARABY 04091 UNIDA PONOROGO
   ========================================================================== */

// Konfigurasi Tema Tailwind CSS
if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          sans: ['Inter', 'sans-serif'],
          heading: ['Plus Jakarta Sans', 'sans-serif'],
          serif: ['Playfair Display', 'serif'],
        },
        colors: {
          royal: {
            deep: '#2E1065',      // Ungu Gelap Pekat
            dark: '#3B0764',      // Ungu Royal Tua
            primary: '#7E22CE',   // Ungu Royal Utama
            vivid: '#9333EA',     // Ungu Cerah
            lilac: '#C084FC',     // Ungu Muda Pastel
            soft: '#E9D5FF',      // Ungu Muda Lembut
            lavender: '#F3E8FF',  // Lavender Lembut (Card/Section)
            mist: '#FAF5FF',      // Latar Utama Lavender Muda
            gold: '#D97706',      // Aksen Emas Hangat
            goldBright: '#F59E0B',// Aksen Emas Terang
          }
        }
      }
    }
  };
}

// URL Web App Google Apps Script setelah Deploy
const GOOGLE_SHEETS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxCAMstAxfotrLwr5az0TnHGiAqcqLoyhOegxi_bKd79whUOA0GctJpa_OiszfRMk9_/exec';
let latestEPassText = '';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    document.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });
  }

  // 2. Countdown Timer Real-Time menuju 9 Januari 2027 19:30 WIB
  const eventTargetDate = new Date('2027-01-09T19:30:00+07:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = eventTargetDate - now;

    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMinutes = document.getElementById('cd-minutes');
    const elSeconds = document.getElementById('cd-seconds');

    if (!elDays) return;

    if (distance <= 0) {
      elDays.textContent = '00';
      elHours.textContent = '00';
      elMinutes.textContent = '00';
      elSeconds.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    elDays.textContent = String(days).padStart(2, '0');
    elHours.textContent = String(hours).padStart(2, '0');
    elMinutes.textContent = String(minutes).padStart(2, '0');
    elSeconds.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 3. Form Buku Tamu: kirim ke Google Spreadsheet lalu generate E-Pass
  const guestForm = document.getElementById('guestbook-form');
  const epassResult = document.getElementById('epass-result');

  if (guestForm && epassResult) {
    guestForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      let isValid = true;

      const requiredIds = ['guest-name', 'guest-origin', 'guest-category', 'guest-wa'];
      requiredIds.forEach(id => {
        const el = document.getElementById(id);
        const err = el.parentElement.querySelector('.error-msg');
        let valid = el.value.trim() !== '';

        if (id === 'guest-wa' && valid) {
          valid = el.value.replace(/\D/g, '').length >= 9;
        }

        if (!valid) {
          isValid = false;
          el.classList.add('border-red-500', 'bg-red-50/40');
          if (err) err.classList.remove('hidden');
        } else {
          el.classList.remove('border-red-500', 'bg-red-50/40');
          if (err) err.classList.add('hidden');
        }
      });

      if (!isValid) return;

      const nameVal = document.getElementById('guest-name').value.trim();
      const originVal = document.getElementById('guest-origin').value.trim();
      const categoryVal = document.getElementById('guest-category').value;
      const statusVal = document.getElementById('guest-status').value;

      // Pembagian area duduk mengikuti Denah Tamu Undangan pada halaman
      let seatingArea = 'Area duduk dikonfirmasi oleh panitia';
      if (categoryVal === 'Purna Racana / Alumni') {
        seatingArea = 'Area VVIP • Baris Depan';
      } else if (categoryVal === 'Delegasi Racana Sahabat / Putra') {
        seatingArea = 'Area Sahabat • Serambi Utara Gedung';
      } else if (categoryVal === 'Delegasi Racana Sahabat / Putri') {
        seatingArea = 'Area Sahabat • Serambi Selatan Gedung';
      }

      if (statusVal.includes('Berhalangan')) {
        seatingArea = 'Tidak ada penempatan area duduk (berhalangan hadir)';
      }

      // Penentuan Kode E-Pass
      const randomNum = Math.floor(100 + Math.random() * 899);
      const passCode = `ALF-2026-${randomNum}`;
      const waVal = document.getElementById('guest-wa').value.trim();

      if (!GOOGLE_SHEETS_WEB_APP_URL.startsWith('https://script.google.com/macros/s/')) {
        alert('Koneksi Google Spreadsheet belum diatur. Panitia perlu memasang URL Web App Apps Script pada file website.');
        return;
      }

      const submitButton = guestForm.querySelector('button[type="submit"]');
      const originalButtonHTML = submitButton.innerHTML;
      submitButton.disabled = true;
      submitButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Menyimpan data ke Spreadsheet...</span>';

      const attendanceData = {
        passCode: passCode,
        nama: nameVal,
        asal: originVal,
        kategori: categoryVal,
        whatsapp: waVal,
        status: statusVal,
        areaDuduk: seatingArea,
        sumber: 'Website Buku Tamu Dies Maulidiyah'
      };

      try {
        await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(attendanceData)
        });
      } catch (error) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonHTML;
        alert('Pengiriman data gagal. Periksa koneksi internet, lalu coba kembali. E-Pass belum dibuat.');
        console.error('Gagal mengirim data ke Google Spreadsheet:', error);
        return;
      }

      // Isi data ke Kartu E-Pass
      document.getElementById('pass-code').textContent = passCode;
      document.getElementById('pass-name').textContent = nameVal;
      document.getElementById('pass-origin').textContent = originVal;
      document.getElementById('pass-category').textContent = categoryVal;
      document.getElementById('pass-status').textContent = statusVal;
      document.getElementById('pass-seating-area').textContent = seatingArea;

      latestEPassText =
`E-PASS DIES MAULIDIYAH RACANA AL-FARABY 04091
Kampus       : UNIDA Gontor, Ponorogo
Kode Pass    : ${passCode}
Nama         : ${nameVal}
Asal         : ${originVal}
Kategori     : ${categoryVal}
Status       : ${statusVal}
Denah Duduk  : ${seatingArea}`;

      // Pulihkan tombol
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonHTML;

      // Tampilkan E-Pass
      guestForm.classList.add('hidden');
      epassResult.classList.remove('hidden');
      epassResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});

// 4. Salin Detail E-Pass
function copyEPass() {
  const temp = document.createElement('textarea');
  temp.value = latestEPassText;
  document.body.appendChild(temp);
  temp.select();
  try {
    document.execCommand('copy');
    const toast = document.getElementById('copy-toast');
    if (toast) {
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 3500);
    }
  } catch (e) {
    console.error(e);
  }
  document.body.removeChild(temp);
}

// 5. Download E-Pass sebagai JPG
async function downloadEPassJPG() {
  const cardElement = document.getElementById('epass-card');
  const btnDownload = document.getElementById('btn-download-jpg');
  const passCode = document.getElementById('pass-code').textContent.trim();
  const guestName = document.getElementById('pass-name').textContent.trim().replace(/[^a-zA-Z0-9]/g, '_');

  const originalText = btnDownload.innerHTML;
  btnDownload.disabled = true;
  btnDownload.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Memproses Gambar...</span>';

  try {
    const canvas = await html2canvas(cardElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#2E1065'
    });

    const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.95);

    const downloadLink = document.createElement('a');
    downloadLink.href = jpgDataUrl;
    downloadLink.download = `E-Pass_${passCode}_${guestName}.jpg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  } catch (error) {
    console.error('Gagal mengunduh E-Pass:', error);
    alert('Gagal mengunduh gambar. Silakan screenshot kartu E-Pass Anda secara manual.');
  } finally {
    btnDownload.disabled = false;
    btnDownload.innerHTML = originalText;
  }
}
