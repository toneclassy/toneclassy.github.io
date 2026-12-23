(function () {
  'use strict';

  // Google Sheets Web App URL (tab KHÁCH ONL trong Bảng AI)
  const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbygH-mMf1Jk67Dn_3PQkvFL9RrRP4bRjbNFODhK8MMk4PjC2szlNNb86MnXpxdlR4QJ/exec';

  // Dữ liệu sản phẩm đồng bộ từ tab "Sản phẩm" (Google Sheets) & ảnh từ media/T-One-Classy
  const PRODUCTS = [
    {
      code: 'QJ01',
      name: 'Quần Jean Cạp Cao Ống Suông',
      category: 'Quần Jean',
      price: 450000,
      oldPrice: 590000,
      discount: '-24%',
      badge: 'FREESHIP -24%',
      promo: '450.000đ (Giá gốc 590.000đ) • Miễn phí giao hàng toàn quốc • Cắt gấu miễn phí',
      colors: ['Xanh than'],
      sizes: ['S bé', 'S', 'M bé', 'M', 'L bé', 'L', 'XL', '2XL'],
      material: 'Chất jean 90% cotton mặc mềm thoải mái, không cứng bụng, giặt máy không phai màu, không bai nhão (jean đứng phom tôn dáng).',
      description: 'Quần jean xanh than cạp cao, ống suông rộng 26–31cm, dài 90–103cm, chỉ may vàng nâu tinh tế, ôm gọn bụng che khuyết điểm bụng dưới tốt, khoá kéo mượt, bảo hành đường may 12 tháng.',
      sizeInfo: 'S bé/S (eo 64–66), M bé/M (eo 71–73), L bé/L (eo 75–77), XL (eo 79–81), 2XL (eo 84–86). Sai số ±1–1.5cm.',
      images: [
        './media/QJ01/01_mau.jpg',
        './media/QJ01/02_san-pham.jpg',
        './media/QJ01/can-chat_01.jpg',
        './media/QJ01/can-chat_02.jpg'
      ]
    },
    {
      code: 'AV01',
      name: 'Áo Vest Công Sở T-One Classy',
      category: 'Áo Vest',
      price: 650000,
      oldPrice: 890000,
      discount: '-27%',
      badge: 'BESTSELLER -27%',
      promo: '650.000đ (Giá gốc 890.000đ) • Miễn phí giao hàng toàn quốc',
      colors: ['Be nâu', 'Be chanh', 'Xám', 'Đen', 'Xanh than'],
      sizes: ['S', 'M', 'L'],
      material: 'Chất liệu TR không nhăn, lớp lót lụa mềm mại, đệm vai định hình phom.',
      description: 'Thiết kế cổ ve sắc nét, chiết eo nhẹ nhàng, 1 khuy cài tinh tế, tôn bờ vai cân đối thanh thoát, dễ phối quần âu đi làm hoặc quần jean đi chơi.',
      sizeInfo: 'Size S, M, L (tư vấn theo chiều cao, cân nặng và vòng eo).',
      images: [
        './media/AV01/01_be-nau.jpg',
        './media/AV01/02_be-chanh.jpg',
        './media/AV01/03_xam.jpg',
        './media/AV01/can-chat_01_xam.jpg',
        './media/AV01/can-chat_02_trang-kem.jpg',
        './media/AV01/can-chat_03_be-nau.jpg'
      ]
    },
    {
      code: 'QV01',
      name: 'Quần Vải Ống Suông Xếp Ly Công Sở',
      category: 'Quần vải',
      price: 390000,
      oldPrice: 520000,
      discount: '-25%',
      badge: 'SALE -25%',
      promo: '390.000đ (Giá gốc 520.000đ) • Miễn phí giao hàng toàn quốc',
      colors: ['Đen', 'Be'],
      sizes: ['S', 'M', 'L', 'XL'],
      material: 'Vải dày dặn mịn loại 1, đứng form, ít nhăn.',
      description: 'Quần vải cạp cao ống suông xếp ly trước tạo ly giữa thẳng tắp, hack dáng công sở, bán lẻ hoặc mix theo set cùng Áo Vest.',
      sizeInfo: 'Size S, M, L, XL (tư vấn theo chiều cao, cân nặng và vòng eo).',
      images: ['./media/QV01/qv01_01.jpeg']
    },
    {
      code: 'SM01',
      name: 'Áo Sơ Mi Linen Sọc Kẻ',
      category: 'Áo sơ mi',
      price: 390000,
      oldPrice: 520000,
      discount: '-25%',
      badge: 'THIẾT KẾ -25%',
      promo: '390.000đ (Giá gốc 520.000đ) • Miễn phí giao hàng toàn quốc',
      colors: ['Sọc kẻ trắng kem'],
      sizes: ['Freesize (<65kg)'],
      material: 'Linen xước, mềm, mịn, thoáng mát.',
      description: 'Hàng thiết kế, ảnh thật tự chụp, form rộng freesize dưới 65kg. Dài áo 69, dài tay 50, ngang vai sau 55, vòng ngực 123.5cm.',
      sizeInfo: 'Freesize cho khách dưới 65kg.',
      images: ['./media/SM01/sm01_01.jpg', './media/SM01/sm01_02.jpg']
    },
    {
      code: 'CV01',
      name: 'Chân Váy Xoè Tuyết Mưa Lót Lụa',
      category: 'Chân váy',
      price: 290000,
      oldPrice: 390000,
      discount: '-26%',
      badge: 'ƯU ĐÃI -26%',
      promo: '290.000đ (Giá gốc 390.000đ) • Miễn phí giao hàng toàn quốc',
      colors: ['Đen', 'Xám'],
      sizes: ['XS', 'S', 'M', 'L'],
      material: 'Tuyết mưa không nhăn, có lớp lót lụa.',
      description: 'Chân váy xoè dài 72–80cm, che khuyết điểm vòng 2 và vòng 3, dễ mix đồ đi làm và đi chơi.',
      sizeInfo: 'Đủ size XS, S, M, L (tư vấn theo chiều cao, cân nặng và vòng eo).',
      images: ['./media/CV01/cv01_01.jpeg', './media/CV01/cv01_02.jpeg']
    }
  ];

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString('vi-VN') + 'đ';
  }

  // ===== AUDIO / MUSIC =====
  let soundOn = false;
  let audioEl = null;
  let audioCtx = null;
  let musicTimer = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
  }

  function playTap() {
    if (!soundOn) return;
    try {
      ensureAudioCtx();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(340, audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch (_) {}
  }

  function startAmbient() {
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
        gain.gain.linearRampToValueAtTime(0.02, audioCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.0);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.05);
        step++;
      } catch (_) {}
    }, 950);
  }

  function stopAmbient() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  const musicBtn = document.getElementById('musicBtn');
  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      musicBtn.textContent = soundOn ? '🔊' : '🔇';
      if (soundOn) {
        if (!audioEl) {
          audioEl = new Audio('./media/bg-music.mp3');
          audioEl.loop = true;
          audioEl.volume = 0.4;
          audioEl.addEventListener('error', function () { audioEl = null; startAmbient(); });
        }
        if (audioEl) audioEl.play().catch(startAmbient);
        else startAmbient();
      } else {
        if (audioEl) audioEl.pause();
        stopAmbient();
      }
    });
  }

  // ===== MOBILE MENU =====
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () { mobileNav.classList.toggle('open'); });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { mobileNav.classList.remove('open'); });
    });
  }

  // ===== LIGHTBOX =====
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  function openLightbox(src, caption) {
    lbImg.src = src;
    lbCaption.textContent = caption || '';
    lightbox.classList.add('open');
  }
  function closeLightbox() { lightbox.classList.remove('open'); }
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.querySelectorAll('.zoomable').forEach(function (el) {
    el.addEventListener('click', function () {
      playTap();
      openLightbox(el.dataset.src, el.dataset.caption);
    });
  });

  // ===== STATUS MODAL =====
  const statusModal = document.getElementById('statusModal');
  function showStatus(title, msg, isError) {
    document.getElementById('stIcon').textContent = isError ? '⚠️' : '✅';
    document.getElementById('stTitle').textContent = title;
    document.getElementById('stMsg').textContent = msg;
    statusModal.classList.add('open');
  }
  document.getElementById('stClose').addEventListener('click', function () { statusModal.classList.remove('open'); });
  statusModal.addEventListener('click', function (e) { if (e.target === statusModal) statusModal.classList.remove('open'); });

  // ===== RENDER PRODUCTS =====
  const productGrid = document.getElementById('productGrid');
  function renderProducts(cat) {
    const list = cat === 'all' ? PRODUCTS : PRODUCTS.filter(function (p) { return p.category === cat; });
    productGrid.innerHTML = list.map(function (p) {
      return (
        '<article class="product-card">' +
          '<div class="pc-img-wrap" data-code="' + p.code + '">' +
            '<img src="' + p.images[0] + '" alt="' + p.name + '" loading="lazy">' +
            '<span class="pc-badge">' + p.badge + '</span>' +
          '</div>' +
          '<div class="pc-body">' +
            '<span class="pc-cat">' + p.code + ' • ' + p.category + '</span>' +
            '<h3 class="pc-title">' + p.name + '</h3>' +
            '<p class="pc-material">' + p.material + '</p>' +
            '<div class="pc-price-row">' +
              '<span class="pc-price">' + fmtMoney(p.price) + '</span>' +
              '<span class="pc-old-price">' + fmtMoney(p.oldPrice) + '</span>' +
              '<span class="pc-discount">' + p.discount + '</span>' +
            '</div>' +
            '<div class="pc-actions">' +
              '<button type="button" class="btn btn-outline btn-detail" data-code="' + p.code + '">Chi tiết</button>' +
              '<button type="button" class="btn btn-primary btn-buy" data-code="' + p.code + '">Đặt ngay</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    productGrid.querySelectorAll('.pc-img-wrap, .btn-detail').forEach(function (el) {
      el.addEventListener('click', function () {
        playTap();
        openProductModal(el.dataset.code);
      });
    });
    productGrid.querySelectorAll('.btn-buy').forEach(function (el) {
      el.addEventListener('click', function () {
        playTap();
        selectProductForOrder(el.dataset.code);
      });
    });
  }

  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playTap();
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderProducts(btn.dataset.cat);
    });
  });

  // ===== PRODUCT DETAIL MODAL =====
  const productModal = document.getElementById('productModal');
  let pmProduct = null;
  let pmImgIdx = 0;

  function updatePmImage(idx) {
    if (!pmProduct) return;
    pmImgIdx = (idx + pmProduct.images.length) % pmProduct.images.length;
    document.getElementById('pmMainImg').src = pmProduct.images[pmImgIdx];
    document.querySelectorAll('#pmThumbs img').forEach(function (img, i) {
      img.classList.toggle('active', i === pmImgIdx);
    });
  }

  function openProductModal(code) {
    pmProduct = PRODUCTS.find(function (p) { return p.code === code; });
    if (!pmProduct) return;
    document.getElementById('pmCode').textContent = pmProduct.code + ' • ' + pmProduct.category;
    document.getElementById('pmTitle').textContent = pmProduct.name;
    document.getElementById('pmPrice').innerHTML =
      fmtMoney(pmProduct.price) +
      ' <span class="pc-old-price">' + fmtMoney(pmProduct.oldPrice) + '</span>' +
      ' <span class="pc-discount">' + pmProduct.discount + '</span>';
    document.getElementById('pmPromo').textContent = pmProduct.promo;
    document.getElementById('pmMaterial').textContent = pmProduct.material;
    document.getElementById('pmDesc').textContent = pmProduct.description;
    document.getElementById('pmSizeInfo').textContent = pmProduct.sizeInfo;

    const thumbs = document.getElementById('pmThumbs');
    thumbs.innerHTML = pmProduct.images.map(function (src, i) {
      return '<img src="' + src + '" alt="Ảnh ' + (i + 1) + '" data-i="' + i + '">';
    }).join('');
    thumbs.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('click', function () { updatePmImage(Number(img.dataset.i)); });
    });

    const showArrows = pmProduct.images.length > 1;
    document.getElementById('pmPrev').style.display = showArrows ? 'block' : 'none';
    document.getElementById('pmNext').style.display = showArrows ? 'block' : 'none';
    updatePmImage(0);
    productModal.classList.add('open');
  }

  document.getElementById('pmPrev').addEventListener('click', function () { updatePmImage(pmImgIdx - 1); });
  document.getElementById('pmNext').addEventListener('click', function () { updatePmImage(pmImgIdx + 1); });
  document.getElementById('closeProductModal').addEventListener('click', function () { productModal.classList.remove('open'); });
  productModal.addEventListener('click', function (e) { if (e.target === productModal) productModal.classList.remove('open'); });
  document.getElementById('pmOrderBtn').addEventListener('click', function () {
    productModal.classList.remove('open');
    if (pmProduct) selectProductForOrder(pmProduct.code);
  });

  // ===== ORDER FORM =====
  const fProduct = document.getElementById('fProduct');
  const fColor = document.getElementById('fColor');
  const fSize = document.getElementById('fSize');
  const fQty = document.getElementById('fQty');

  fProduct.innerHTML = PRODUCTS.map(function (p) {
    return '<option value="' + p.code + '">' + p.code + ' - ' + p.name + ' (' + fmtMoney(p.price) + ')</option>';
  }).join('');

  function syncVariants() {
    const p = PRODUCTS.find(function (item) { return item.code === fProduct.value; }) || PRODUCTS[0];
    fColor.innerHTML = p.colors.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
    fSize.innerHTML = p.sizes.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    updateSummary();
  }

  function updateSummary() {
    const p = PRODUCTS.find(function (item) { return item.code === fProduct.value; }) || PRODUCTS[0];
    const qty = Math.max(1, parseInt(fQty.value || '1', 10));
    document.getElementById('sumProduct').textContent = p.code + ' — ' + p.name;
    document.getElementById('sumVariant').textContent = fColor.value + ' / ' + fSize.value;
    document.getElementById('sumQty').textContent = qty;
    document.getElementById('sumTotal').textContent = fmtMoney(p.price * qty);
  }

  function selectProductForOrder(code) {
    fProduct.value = code;
    syncVariants();
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { document.getElementById('fName').focus({ preventScroll: true }); }, 500);
  }

  fProduct.addEventListener('change', syncVariants);
  fColor.addEventListener('change', updateSummary);
  fSize.addEventListener('change', updateSummary);
  fQty.addEventListener('input', updateSummary);

  document.getElementById('orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    playTap();

    const p = PRODUCTS.find(function (item) { return item.code === fProduct.value; }) || PRODUCTS[0];
    const qty = Math.max(1, parseInt(fQty.value || '1', 10));
    const fullName = document.getElementById('fName').value.trim();
    const phone = document.getElementById('fPhone').value.trim().replace(/\s+/g, '');
    const address = document.getElementById('fAddress').value.trim();
    const note = document.getElementById('fNote').value.trim();

    if (!fullName) return showStatus('Thiếu họ và tên', 'Vui lòng nhập họ và tên người nhận.', true);
    if (!/^0\d{8,10}$/.test(phone)) return showStatus('Số điện thoại chưa đúng', 'Vui lòng nhập SĐT Việt Nam hợp lệ (bắt đầu bằng 0, 9–11 số).', true);
    if (!address) return showStatus('Thiếu địa chỉ', 'Vui lòng nhập địa chỉ nhận hàng chi tiết.', true);

    const payload = {
      timestamp: new Date().toLocaleString('vi-VN'),
      full_name: fullName,
      phone_number: phone,
      address: address,
      combo: p.code + ' - ' + p.name + ' x' + qty + ' (' + fmtMoney(p.price * qty) + ')',
      size: fSize.value,
      color: fColor.value,
      note: note,
      page_url: window.location.href
    };

    try {
      const logs = JSON.parse(localStorage.getItem('tc_orders') || '[]');
      logs.push(payload);
      localStorage.setItem('tc_orders', JSON.stringify(logs));
    } catch (_) {}

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'ĐANG GỬI ĐƠN...';

    fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'XÁC NHẬN ĐẶT HÀNG';
        document.getElementById('orderForm').reset();
        syncVariants();
        showStatus(
          'Đặt hàng thành công!',
          'Cảm ơn chị ' + fullName + ' đã tin chọn T-One Classy! 💕\nĐơn hàng ' + payload.combo + ' đã được ghi nhận.\nNhân viên shop sẽ liên hệ số ' + phone + ' xác nhận size & màu và giao miễn phí tận nơi cho chị ạ!',
          false
        );
      })
      .catch(function (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'XÁC NHẬN ĐẶT HÀNG';
        showStatus('Có lỗi khi gửi đơn', 'Không kết nối được tới Google Sheets.\n(' + err.message + ')', true);
      });
  });

  // INIT
  renderProducts('all');
  syncVariants();
})();

// ===== LIVE COUNTDOWN TIMER =====
(function () {
  var hEl = document.getElementById('cdH');
  var mEl = document.getElementById('cdM');
  var sEl = document.getElementById('cdS');
  if (!hEl || !mEl || !sEl) return;
  var totalSec = 2 * 3600 + 45 * 60 + 30;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  setInterval(function () {
    totalSec = totalSec > 0 ? totalSec - 1 : 2 * 3600 + 45 * 60;
    hEl.textContent = pad(Math.floor(totalSec / 3600));
    mEl.textContent = pad(Math.floor((totalSec % 3600) / 60));
    sEl.textContent = pad(totalSec % 60);
  }, 1000);
})();

// ===== SCROLL REVEAL ANIMATION =====
(function () {
  var targets = document.querySelectorAll('.section-head, .product-card, .lookbook-card, .size-card, .feedback-card, .rating-summary, .order-form');
  if (!('IntersectionObserver' in window)) return;
  targets.forEach(function (el) { el.classList.add('reveal'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach(function (el) { io.observe(el); });
})();

// ===== SOCIAL PROOF TOAST NOTIFICATIONS =====
(function () {
  var toast = document.getElementById('orderToast');
  if (!toast) return;
  var fakeOrders = [
    ['Chị Minh Anh (Hà Nội)', 'Quần Jean Cạp Cao QJ01', '1 phút trước'],
    ['Chị Thu Hương (TP.HCM)', 'Áo Vest Công Sở AV01', '2 phút trước'],
    ['Chị Lan Phương (Đà Nẵng)', 'Quần Vải Xếp Ly QV01', '3 phút trước'],
    ['Chị Ngọc Bích (Hải Phòng)', 'Set Sơ Mi SM01 + Jean QJ01', '4 phút trước'],
    ['Chị Thanh Tâm (Cần Thơ)', 'Chân Váy Tuyết Mưa CV01', '5 phút trước'],
    ['Chị Hoàng Yến (Bình Dương)', '2 Quần Jean QJ01 (size M, L)', '6 phút trước'],
    ['Chị Khánh Linh (Nghệ An)', 'Áo Vest Be Nâu AV01', '7 phút trước'],
    ['Chị Thùy Dung (Bắc Ninh)', 'Chân Váy Đen CV01', '8 phút trước'],
    ['Chị Mỹ Duyên (Đồng Nai)', 'Quần Vải Be QV01', '9 phút trước'],
    ['Chị Phương Thảo (Huế)', 'Áo Sơ Mi Linen SM01', '11 phút trước'],
    ['Chị Bảo Trân (Quảng Ninh)', 'Set Vest Xám AV01 + Quần Đen', '12 phút trước'],
    ['Chị Kiều Oanh (Thanh Hóa)', 'Quần Jean QJ01 (size S bé)', '14 phút trước']
  ];
  var idx = 0;
  function showNext() {
    var o = fakeOrders[idx % fakeOrders.length];
    toast.innerHTML = '<strong>🛍️ ' + o[0] + '</strong> vừa đặt <span>' + o[1] + '</span><small>✓ Đã xác nhận • ' + o[2] + '</small>';
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3800);
    idx++;
  }
  setTimeout(showNext, 1800);
  setInterval(showNext, 7500);
})();

// ===== HERO AUTO-SLIDER =====
(function () {
  var slider = document.getElementById('heroSlider');
  var dotsWrap = document.getElementById('heroDots');
  if (!slider || !dotsWrap) return;
  var slides = Array.from(slider.querySelectorAll('.hero-slide'));
  if (!slides.length) return;
  var current = 0;
  dotsWrap.innerHTML = slides.map(function (_, i) {
    return '<button type="button" aria-label="Ảnh ' + (i + 1) + '"' + (i === 0 ? ' class="active"' : '') + '></button>';
  }).join('');
  var dots = Array.from(dotsWrap.querySelectorAll('button'));
  function go(idx) {
    current = (idx + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('active', i === current); });
    dots.forEach(function (d, i) { d.classList.toggle('active', i === current); });
  }
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () { go(i); });
  });
  setInterval(function () { go(current + 1); }, 3600);
})();

// ===== FAQ ACCORDION =====
(function () {
  document.querySelectorAll('.faq-item .faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      item.classList.toggle('open');
    });
  });
})();

// ===== SEE MORE REVIEWS TOGGLE =====
(function () {
  var btn = document.getElementById('seeMoreReviews');
  if (!btn) return;
  var expanded = false;
  btn.addEventListener('click', function () {
    expanded = !expanded;
    document.querySelectorAll('.review-extra').forEach(function (card) {
      card.hidden = !expanded;
    });
    btn.textContent = expanded ? 'Thu gọn ‹' : 'Xem thêm ›';
  });
})();
