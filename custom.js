(function () {
  'use strict';

  // =========================================================================
  // CẤU HÌNH GOOGLE SHEETS WEBHOOK (tab KHÁCH ONL trong Bảng AI)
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
    if (document.getElementById('tc-music-btn')) return;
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
      'background:rgba(0,0,0,0.58)',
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

    function close() { overlay.remove(); }
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.getElementById('tc-modal-ok').addEventListener('click', close);
  }

  // =========================================================================
  // 3. LIGHTBOX PHÓNG TO ẢNH (giống LadiPage gốc)
  // =========================================================================
  function extractBgUrl(el) {
    if (!el) return '';
    const bg = getComputedStyle(el).backgroundImage || el.style.backgroundImage || '';
    const m = bg.match(/url\(["']?([^"')]+)["']?\)/i);
    return m ? m[1] : '';
  }

  function openLightbox(images, startIndex) {
    if (!images || !images.length) return;
    let idx = startIndex || 0;
    const old = document.getElementById('tc-lightbox');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'tc-lightbox';
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:100001',
      'background:rgba(0,0,0,0.9)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:16px'
    ].join(';');

    const img = document.createElement('img');
    img.style.cssText = 'max-width:92vw;max-height:86vh;border-radius:8px;object-fit:contain;box-shadow:0 8px 32px rgba(0,0,0,0.5);';
    img.src = images[idx];

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = 'position:fixed;top:16px;right:20px;width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,0.2);color:#fff;font-size:28px;line-height:1;cursor:pointer;';

    const counter = document.createElement('div');
    counter.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);color:#fff;font-size:13px;font-family:system-ui,sans-serif;background:rgba(0,0,0,0.5);padding:4px 12px;border-radius:99px;';

    function update() {
      img.src = images[idx];
      counter.textContent = (idx + 1) + ' / ' + images.length;
    }

    function prev() {
      idx = (idx - 1 + images.length) % images.length;
      update();
      playTapSound();
    }

    function next() {
      idx = (idx + 1) % images.length;
      update();
      playTapSound();
    }

    overlay.appendChild(img);
    overlay.appendChild(closeBtn);
    if (images.length > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.innerHTML = '‹';
      prevBtn.style.cssText = 'position:fixed;left:12px;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:none;background:rgba(255,255,255,0.2);color:#fff;font-size:28px;cursor:pointer;';
      prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prev(); });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.innerHTML = '›';
      nextBtn.style.cssText = 'position:fixed;right:12px;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:none;background:rgba(255,255,255,0.2);color:#fff;font-size:28px;cursor:pointer;';
      nextBtn.addEventListener('click', function (e) { e.stopPropagation(); next(); });

      overlay.appendChild(prevBtn);
      overlay.appendChild(nextBtn);
    }
    overlay.appendChild(counter);
    update();

    function close() { overlay.remove(); }
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });

    document.body.appendChild(overlay);
  }

  // =========================================================================
  // 4. GALLERY / CHUYỂN ẢNH SẢN PHẨM
  // =========================================================================
  function bindGalleries() {
    const galleries = document.querySelectorAll('.com-gallery');
    galleries.forEach(function (gallery) {
      const slides = Array.from(gallery.querySelectorAll('.gallery-view-item'));
      const thumbs = Array.from(gallery.querySelectorAll('.gallery-controls-item'));
      const scrollWrap = gallery.querySelector('.gallery-controls-wrap');
      if (!slides.length) return;

      let activeIdx = slides.findIndex(function (s) { return s.classList.contains('active'); });
      if (activeIdx < 0) activeIdx = 0;

      // Gỡ class lazy để ảnh ở slide 1-4 luôn hiển thị ngay lập tức
      slides.forEach(function (s) { s.classList.remove('lazy'); });
      thumbs.forEach(function (t) { t.classList.remove('lazy'); });

      function setActive(newIdx) {
        activeIdx = (newIdx + slides.length) % slides.length;
        slides.forEach(function (s, i) {
          s.classList.remove('lazy');
          const isAct = i === activeIdx;
          s.classList.toggle('active', isAct);
          s.style.display = isAct ? 'block' : 'none';
          s.style.opacity = isAct ? '1' : '0';
          s.style.transform = 'translate3d(0,0,0)';
          s.style.pointerEvents = isAct ? 'auto' : 'none';
          s.style.zIndex = isAct ? '2' : '1';
        });
        thumbs.forEach(function (t, i) {
          t.classList.remove('lazy');
          const isAct = i === activeIdx;
          t.classList.toggle('active', isAct);
          t.style.outline = isAct ? '2px solid #111827' : 'none';
          t.style.outlineOffset = '-2px';
        });
        if (thumbs[activeIdx]) {
          thumbs[activeIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }

      // Hỗ trợ vuốt trái/phải trên điện thoại (touch swipe)
      const viewBox = gallery.querySelector('.gallery-view') || gallery;
      let touchStartX = 0;
      viewBox.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      viewBox.addEventListener('touchend', function (e) {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 35) {
          playTapSound();
          if (diff < 0) setActive(activeIdx + 1);
          else setActive(activeIdx - 1);
        }
      }, { passive: true });

      setActive(activeIdx);

      // Click thumbnail -> chuyển ảnh
      thumbs.forEach(function (t, i) {
        t.style.cursor = 'pointer';
        t.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          playTapSound();
          setActive(i);
        });
      });

      // Click nút Next / Prev trên ảnh chính
      gallery.querySelectorAll('.gallery-view-icon-next').forEach(function (btn) {
        btn.style.cursor = 'pointer';
        btn.style.zIndex = '5';
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          playTapSound();
          setActive(activeIdx + 1);
        });
      });
      gallery.querySelectorAll('.gallery-view-icon-prev').forEach(function (btn) {
        btn.style.cursor = 'pointer';
        btn.style.zIndex = '5';
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          playTapSound();
          setActive(activeIdx - 1);
        });
      });

      // Click nút Next / Prev trên thanh thumbnail
      gallery.querySelectorAll('.gallery-controls-icon-next').forEach(function (btn) {
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          playTapSound();
          if (scrollWrap) scrollWrap.scrollBy({ left: 180, behavior: 'smooth' });
          setActive(activeIdx + 1);
        });
      });
      gallery.querySelectorAll('.gallery-controls-icon-prev').forEach(function (btn) {
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          playTapSound();
          if (scrollWrap) scrollWrap.scrollBy({ left: -180, behavior: 'smooth' });
          setActive(activeIdx - 1);
        });
      });

      // Click vào ảnh chính -> mở lightbox phóng to
      const slideUrls = slides.map(extractBgUrl).filter(Boolean);
      slides.forEach(function (s, i) {
        s.style.cursor = 'zoom-in';
        s.addEventListener('click', function (e) {
          e.preventDefault();
          playTapSound();
          if (slideUrls.length) openLightbox(slideUrls, i);
        });
      });
    });
  }

  // =========================================================================
  // 5. SỰ KIỆN CLICK (MUA NGAY -> CUỘN TỚI FORM, CHỌN COMBO/SIZE)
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
    const form = getForm();

    // Cuộn tới form khi bấm các nút "MUA NGAY" / "ĐẶT HÀNG" ngoài form
    document.querySelectorAll('a, button, div, span').forEach(function (el) {
      if (form && el.closest('form')) return;
      if (el.children.length > 2) return;
      const txt = (el.textContent || '').trim().toUpperCase();
      if (
        txt === 'MUA NGAY' ||
        txt === 'ĐẶT HÀNG NGAY' ||
        txt === 'ĐẶT MUA NGAY' ||
        txt === 'SỞ HỮU NGAY' ||
        txt === 'ĐĂNG KÝ NGAY' ||
        txt === 'ĐẶT HÀNG'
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
  // 6. GỬI ĐƠN HÀNG VỀ GOOGLE SHEETS (TAB KHÁCH ONL)
  // =========================================================================
  let isSubmitting = false;

  function submitOrder(form) {
    if (isSubmitting) return;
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

    try {
      const logs = JSON.parse(localStorage.getItem('tc_orders') || '[]');
      logs.push(orderData);
      localStorage.setItem('tc_orders', JSON.stringify(logs));
    } catch (_) {}

    isSubmitting = true;
    showModal('Đang gửi đơn...', 'Vui lòng chờ trong giây lát...', false);

    fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(orderData)
    })
      .then(function () {
        isSubmitting = false;
        form.reset();
        showModal(
          'Đặt hàng thành công!',
          'Cảm ơn ' + fullName + '!\nShop đã nhận được đơn (' + orderData.combo + ') và sẽ gọi xác nhận qua số ' + phone + ' sớm nhất.',
          false
        );
      })
      .catch(function (err) {
        isSubmitting = false;
        showModal('Có lỗi khi gửi đơn', 'Không kết nối được tới Google Sheets.\n(' + err.message + ')', true);
      });
  }

  function bindOrderForm() {
    const form = getForm();
    if (!form) return;

    // Bắt sự kiện submit native
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();
      submitOrder(form);
    }, true);

    // Webcake ẩn <button type="submit"> và dùng <div> giả làm nút "XÁC NHẬN ĐẶT HÀNG"
    form.querySelectorAll('div, span, button, a').forEach(function (el) {
      if (el.children.length > 3) return;
      const txt = (el.textContent || '').trim().toUpperCase();
      if (
        (txt.includes('XÁC NHẬN') || txt.includes('ĐẶT HÀNG') || txt.includes('HOÀN TẤT')) &&
        txt.length < 40
      ) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          submitOrder(form);
        });
      }
    });
  }

  function init() {
    createMusicButton();
    bindGalleries();
    bindClickActions();
    bindOrderForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
