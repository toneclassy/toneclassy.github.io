(function () {
  'use strict';

  // =========================================================================
  // CẤU HÌNH GOOGLE SHEETS WEBHOOK
  // Dán URL Web App từ Google Apps Script (xem file google-apps-script.gs)
  // =========================================================================
  const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbygH-mMf1Jk67Dn_3PQkvFL9RrRP4bRjbNFODhK8MMk4PjC2szlNNb86MnXpxdlR4QJ/exec';

  // =========================================================================
  // 1. NHẠC NỀN & NÚT BẬT/TẮT NỔI (hỗ trợ cả assets/bg-music.mp3 nếu có)
  // =========================================================================
  let soundOn = false;
  let audioEl = null;
  let audioCtx = null;
  let musicTimer = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
  }

  function playTapSound() {
    if (!soundOn) return;
    try {
      ensureAudioCtx();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(340, audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.07);
    } catch (_) {}
  }

  function startAmbientLoop() {
    ensureAudioCtx();
    if (!audioCtx || musicTimer) return;
    const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0];
    let step = 0;
    musicTimer = setInterval(function () {
      if (!soundOn || !audioCtx) return;
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.025, audioCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.1);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.15);
        step++;
      } catch (_) {}
    }, 950);
  }

  function stopAmbientLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function createMusicButton() {
    const btn = document.createElement('button');
    btn.id = 'tc-music-btn';
    btn.type = 'button';
    btn.title = 'Bật/Tắt nhạc nền';
    btn.innerHTML = '🔇';
    btn.style.cssText = [
      'position:fixed',
      'right:16px',
      'bottom:18px',
      'z-index:99999',
      'width:46px',
      'height:46px',
      'border-radius:50%',
      'border:2px solid #fff',
      'background:linear-gradient(135deg,#111827,#374151)',
      'color:#fff',
      'font-size:20px',
      'cursor:pointer',
      'box-shadow:0 4px 16px rgba(0,0,0,0.35)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'transition:transform .2s ease'
    ].join(';');

    btn.addEventListener('click', function () {
      soundOn = !soundOn;
      if (soundOn) {
        btn.innerHTML = '🔊';
        btn.style.transform = 'scale(1.08)';
        if (!audioEl) {
          audioEl = new Audio('./assets/bg-music.mp3');
          audioEl.loop = true;
          audioEl.volume = 0.45;
          audioEl.addEventListener('error', function () {
            audioEl = null;
            startAmbientLoop();
          });
        }
        if (audioEl) {
          audioEl.play().catch(function () {
            startAmbientLoop();
          });
        } else {
          startAmbientLoop();
        }
      } else {
        btn.innerHTML = '🔇';
        btn.style.transform = 'scale(1)';
        if (audioEl) audioEl.pause();
        stopAmbientLoop();
      }
    });

    document.body.appendChild(btn);
  }

  // =========================================================================
  // 2. MODAL THÔNG BÁO ĐẶT HÀNG
  // =========================================================================
  function showModal(title, message, isError) {
    const existing = document.getElementById('tc-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'tc-modal';
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:100000',
      'background:rgba(0,0,0,0.55)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:16px'
    ].join(';');

    const box = document.createElement('div');
    box.style.cssText = [
      'background:#fff',
      'color:#111827',
      'border-radius:14px',
      'max-width:380px',
      'width:100%',
      'padding:24px 20px',
      'text-align:center',
      'box-shadow:0 12px 32px rgba(0,0,0,0.28)',
      'font-family:system-ui,-apple-system,sans-serif'
    ].join(';');

    box.innerHTML =
      '<div style="font-size:38px;margin-bottom:8px;">' + (isError ? '⚠️' : '✅') + '</div>' +
      '<h3 style="margin:0 0 8px;font-size:19px;font-weight:700;">' + title + '</h3>' +
      '<p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#374151;white-space:pre-line;">' + message + '</p>' +
      '<button type="button" id="tc-modal-ok" style="padding:10px 26px;border:none;border-radius:8px;background:#111827;color:#fff;font-size:14px;font-weight:600;cursor:pointer;">Đóng</button>';

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    function close() {
      overlay.remove();
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.getElementById('tc-modal-ok').addEventListener('click', close);
  }

  // =========================================================================
  // 3. SỰ KIỆN CLICK (MUA NGAY -> CUỘN TỚI FORM, CHỌN COMBO/SIZE)
  // =========================================================================
  function getForm() {
    return document.querySelector('form');
  }

  function scrollToForm() {
    const form = getForm();
    if (!form) return;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () {
      const nameInput = form.querySelector('input[name="full_name"]');
      if (nameInput) nameInput.focus({ preventScroll: true });
    }, 550);
  }

  function bindClickActions() {
    // Cuộn tới form khi bấm các nút "MUA NGAY" / "ĐẶT HÀNG NGAY" ngoài form
    const allEls = document.querySelectorAll('a, button, div, span');
    allEls.forEach(function (el) {
      if (el.closest('form')) return;
      if (el.children.length > 2) return;
      const txt = (el.textContent || '').trim().toUpperCase();
      if (
        txt === 'MUA NGAY' ||
        txt === 'ĐẶT HÀNG NGAY' ||
        txt === 'ĐẶT MUA NGAY' ||
        txt === 'SỞ HỮU NGAY' ||
        txt === 'ĐĂNG KÝ NGAY'
      ) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', function (e) {
          e.preventDefault();
          playTapSound();
          scrollToForm();
        });
      }
    });

    // Chọn 1 combo duy nhất trong nhóm nberco9a-*
    const comboInputs = Array.from(document.querySelectorAll('input[id^="nberco9a-"]'));
    comboInputs.forEach(function (inp) {
      inp.addEventListener('change', function () {
        playTapSound();
        if (inp.checked) {
          comboInputs.forEach(function (other) {
            if (other !== inp) other.checked = false;
          });
        }
      });
    });

    // Chọn 1 size duy nhất trong nhóm b9rb4rz4-*
    const sizeInputs = Array.from(document.querySelectorAll('input[id^="b9rb4rz4-"]'));
    sizeInputs.forEach(function (inp) {
      inp.addEventListener('change', function () {
        playTapSound();
        if (inp.checked) {
          sizeInputs.forEach(function (other) {
            if (other !== inp) other.checked = false;
          });
        }
      });
    });

    // Âm thanh khi chọn màu eu3yuknm-*
    document.querySelectorAll('input[id^="eu3yuknm-"]').forEach(function (inp) {
      inp.addEventListener('change', playTapSound);
    });
  }

  // =========================================================================
  // 4. GỬI ĐƠN HÀNG VỀ GOOGLE SHEETS
  // =========================================================================
  function bindOrderForm() {
    const form = getForm();
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();
      playTapSound();

      const fullName = (form.querySelector('input[name="full_name"]')?.value || '').trim();
      const phone = (form.querySelector('input[name="phone_number"]')?.value || '').trim().replace(/\s+/g, '');
      const address = (form.querySelector('input[name="address"]')?.value || '').trim();
      const note = (form.querySelector('textarea')?.value || '').trim();

      const combos = Array.from(form.querySelectorAll('input[id^="nberco9a-"]:checked')).map(function (i) { return i.name; });
      const sizes = Array.from(form.querySelectorAll('input[id^="b9rb4rz4-"]:checked')).map(function (i) { return i.name; });
      const colors = Array.from(form.querySelectorAll('input[id^="eu3yuknm-"]:checked')).map(function (i) { return i.name; });

      if (!fullName) {
        showModal('Thiếu họ và tên', 'Vui lòng nhập họ và tên người nhận.', true);
        return;
      }
      if (!/^0\d{8,10}$/.test(phone)) {
        showModal('Số điện thoại chưa đúng', 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (bắt đầu bằng 0, 9–11 số).', true);
        return;
      }
      if (!address) {
        showModal('Thiếu địa chỉ', 'Vui lòng nhập địa chỉ nhận hàng chi tiết.', true);
        return;
      }

      const orderData = {
        timestamp: new Date().toLocaleString('vi-VN'),
        full_name: fullName,
        phone_number: phone,
        address: address,
        combo: combos.join(', ') || 'Chưa chọn',
        size: sizes.join(', ') || 'Tư vấn sau',
        color: colors.join(', ') || 'Tư vấn sau',
        note: note,
        page_url: window.location.href
      };

      // Lưu bản sao local
      try {
        const logs = JSON.parse(localStorage.getItem('tc_orders') || '[]');
        logs.push(orderData);
        localStorage.setItem('tc_orders', JSON.stringify(logs));
      } catch (_) {}

      const submitBtn = form.querySelector('button[type="submit"], button');
      const oldText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'ĐANG GỬI ĐƠN...';
      }

      function finish(success, msg) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = oldText;
        }
        if (success) {
          form.reset();
          showModal('Đặt hàng thành công!', msg, false);
        } else {
          showModal('Có lỗi khi gửi đơn', msg, true);
        }
      }

      if (!GOOGLE_SHEET_WEBHOOK_URL) {
        finish(
          true,
          'Cảm ơn ' + fullName + '!\nĐơn hàng đã được ghi nhận tạm thời.\n\n(Chủ shop nhớ dán URL Google Apps Script vào biến GOOGLE_SHEET_WEBHOOK_URL trong file custom.js để tự động đẩy về Google Sheets.)'
        );
        return;
      }

      fetch(GOOGLE_SHEET_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
        .then(function () {
          finish(
            true,
            'Cảm ơn ' + fullName + '!\nShop đã nhận được đơn hàng (' + orderData.combo + ') và sẽ gọi xác nhận qua số ' + phone + ' sớm nhất.'
          );
        })
        .catch(function (err) {
          finish(false, 'Không kết nối được tới máy chủ Google Sheets. Vui lòng thử lại sau.\n(' + err.message + ')');
        });
    }, true);
  }

  function init() {
    createMusicButton();
    bindClickActions();
    bindOrderForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
