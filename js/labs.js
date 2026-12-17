window.renderLab = function(labId, container) {
  if (labId === 'memory') {
    container.innerHTML = `
      <h3>📏 مبدل و درک ملموس واحدهای حافظه</h3>
      <p style="color:var(--text-muted);font-size:0.88rem">عدد و واحد دلخواه را وارد کنید تا معادل دقیق آن در همه واحدها (مبنای ۱۰۲۴ باینری) و ظرفیت واقعی مثال‌های روزمره را ببینید.</p>
      <div class="lab-grid">
        <div class="lab-box">
          <h4>ورودی مقدار</h4>
          <label>مقدار عددی:</label>
          <input id="memVal" class="lab-input" type="number" min="0" value="4" style="margin:6px 0 10px" />
          <label>واحد:</label>
          <select id="memUnit" class="lab-select" style="margin-top:6px">
            <option value="bit">Bit (بیت)</option>
            <option value="byte">Byte (بایت = ۸ بیت)</option>
            <option value="kb">KB (کیلوبایت)</option>
            <option value="mb">MB (مگابایت)</option>
            <option value="gb" selected>GB (گیگابایت)</option>
            <option value="tb">TB (ترابایت)</option>
          </select>
        </div>
        <div class="lab-box">
          <h4>نتیجه تبدیل دقیق</h4>
          <div id="memResults" class="mono" style="font-size:0.85rem;line-height:1.9"></div>
        </div>
        <div class="lab-box">
          <h4>معادل واقعی در دنیای روزمره</h4>
          <div id="memRealWorld" style="font-size:0.86rem;line-height:1.9"></div>
        </div>
      </div>`;
    const valEl = container.querySelector('#memVal');
    const unitEl = container.querySelector('#memUnit');
    const calc = () => {
      const v = Math.max(0, parseFloat(valEl.value) || 0);
      const mult = { bit: 1 / 8, byte: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4 };
      const bytes = v * mult[unitEl.value];
      const fmt = (n) => n >= 1000 || n === 0 ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : n.toPrecision(4);
      container.querySelector('#memResults').innerHTML = `
        <div>Bits: <strong>${fmt(bytes * 8)}</strong></div>
        <div>Bytes: <strong>${fmt(bytes)}</strong></div>
        <div>KB: <strong>${fmt(bytes / 1024)}</strong></div>
        <div>MB: <strong>${fmt(bytes / 1024 ** 2)}</strong></div>
        <div>GB: <strong>${fmt(bytes / 1024 ** 3)}</strong></div>
        <div>TB: <strong>${fmt(bytes / 1024 ** 4)}</strong></div>`;
      const mb = bytes / (1024 ** 2);
      container.querySelector('#memRealWorld').innerHTML = `
        <div>📄 صفحات متن ساده (~2 KB): <strong>${Math.floor(bytes / 2048).toLocaleString('fa-IR')} صفحه</strong></div>
        <div>📷 عکس موبایل (~3 MB): <strong>${Math.floor(mb / 3).toLocaleString('fa-IR')} عکس</strong></div>
        <div>🎵 فایل صوتی MP3 (~5 MB): <strong>${Math.floor(mb / 5).toLocaleString('fa-IR')} آهنگ</strong></div>
        <div>🎬 فیلم HD (~1.5 GB): <strong>${(bytes / (1.5 * 1024 ** 3)).toFixed(2)} فیلم</strong></div>
        <div>💾 فلاپی 1.44MB قدیمی: <strong>${Math.ceil(mb / 1.44).toLocaleString('fa-IR')} عدد</strong></div>`;
    };
    valEl.addEventListener('input', calc);
    unitEl.addEventListener('change', calc);
    calc();
    return;
  }

  if (labId === 'cluster') {
    container.innerHTML = `
      <h3>💿 شبیه‌ساز قالب‌بندی دیسک، سیستم فایل و اندازه کلاستر (Cluster Size)</h3>
      <p style="color:var(--text-muted);font-size:0.88rem">ببینید انتخاب اندازه کلاستر و نوع قالب‌بندی چطور روی هدررفت فضا (Slack Space) و پشتیبانی از فایل‌های بزرگ اثر می‌گذارد.</p>
      <div class="lab-grid">
        <div class="lab-box">
          <h4>تنظیمات Format و فایل</h4>
          <label>سیستم فایل (File System):</label>
          <select id="fsSelect" class="lab-select" style="margin:6px 0 10px">
            <option value="NTFS" selected>NTFS (استاندارد ویندوز · امن و بدون محدودیت 4GB)</option>
            <option value="exFAT">exFAT (بهترین برای فلش و مک + ویندوز)</option>
            <option value="FAT32">FAT32 (قدیمی · حداکثر فایل تکی 4GB)</option>
          </select>
          <label>اندازه کلاستر (Cluster Size):</label>
          <select id="clusterSizeSelect" class="lab-select" style="margin:6px 0 10px">
            <option value="4" selected>4 KB (متعادل و پیشنهادی)</option>
            <option value="16">16 KB</option>
            <option value="32">32 KB</option>
            <option value="64">64 KB (بزرگ)</option>
          </select>
          <label>حجم یک فایل نمونه (KB): <strong id="fileKbLabel">10 KB</strong></label>
          <input id="fileKbInput" type="range" min="1" max="120" value="10" style="width:100%;margin-top:6px" />
        </div>
        <div class="lab-box">
          <h4>نتیجه اشغال دیسک</h4>
          <div id="clusterStats" style="font-size:0.88rem;line-height:1.9"></div>
          <div id="fsNote" style="margin-top:8px;padding:8px;border-radius:8px;background:var(--bg);font-size:0.82rem"></div>
        </div>
      </div>
      <div class="lab-box" style="margin-top:16px">
        <h4>نقشه ۱۶ کلاستر دیسک (سبز: داده واقعی | نارنجی: فضای پرت Slack | تیره: آزاد)</h4>
        <div id="clusterVisualGrid" class="cluster-grid"></div>
      </div>`;
    const fsSel = container.querySelector('#fsSelect');
    const clSel = container.querySelector('#clusterSizeSelect');
    const fileRange = container.querySelector('#fileKbInput');
    const update = () => {
      const cSize = parseInt(clSel.value, 10);
      const fSize = parseInt(fileRange.value, 10);
      container.querySelector('#fileKbLabel').textContent = fSize + ' KB';
      const neededClusters = Math.ceil(fSize / cSize);
      const allocated = neededClusters * cSize;
      const slack = allocated - fSize;
      const wastePct = Math.round((slack / allocated) * 100);
      container.querySelector('#clusterStats').innerHTML = `
        <div>حجم واقعی فایل: <strong>${fSize} KB</strong></div>
        <div>تعداد کلاستر اشغال‌شده: <strong>${neededClusters} کلاستر (${cSize} KB)</strong></div>
        <div>فضای واقعی مصرف‌شده روی دیسک: <strong>${allocated} KB</strong></div>
        <div style="color:var(--amber)">فضای هدررفته (Slack Space): <strong>${slack} KB (${wastePct}٪)</strong></div>`;
      const fs = fsSel.value;
      const notes = {
        NTFS: '✅ NTFS: پشتیبانی از رمزگذاری، دسترسی کاربران، فایل‌های غول‌پیکر و بازیابی خطا؛ مناسب درایو C و هاردهای ویندوز.',
        exFAT: '✅ exFAT: سبک، مناسب فلش‌مموری و کارت حافظه بالای ۳۲ گیگ، قابل خواندن هم در ویندوز و هم مک بدون محدودیت ۴ گیگ.',
        FAT32: '⚠️ FAT32: قدیمی است و اگر فایلی بزرگ‌تر از ۴ گیگابایت (مثل یک فیلم Full HD یا فایل نصب) داشته باشید خطا می‌دهد!'
      };
      container.querySelector('#fsNote').textContent = notes[fs];
      let cells = '';
      for (let i = 0; i < 16; i++) {
        if (i < neededClusters - 1) cells += `<div class="cluster-cell used">پر (${cSize}K)</div>`;
        else if (i === neededClusters - 1) {
          const rem = fSize - (neededClusters - 1) * cSize;
          cells += `<div class="cluster-cell slack">${rem}K + ${cSize - rem}K پرت</div>`;
        } else cells += `<div class="cluster-cell">آزاد</div>`;
      }
      container.querySelector('#clusterVisualGrid').innerHTML = cells;
    };
    fsSel.addEventListener('change', update);
    clSel.addEventListener('change', update);
    fileRange.addEventListener('input', update);
    update();
    return;
  }

  if (labId === 'motherboard') {
    const parts = [
      { id: 'socket', num: 1, x: 36, y: 48, title: '۱. سوکت CPU (LGA / PGA)', bus: 'متصل مستقیم به Address/Data/Control Bus', desc: 'جایگاه مربعی پردازنده مرکزی با صدها تا هزاران پایه طلایی و اهرم قفل فلزی. پردازنده باید دقیقاً با شماره سوکت مادربرد (مثلاً LGA 1700 یا AM5) هم‌خوانی داشته باشد.' },
      { id: 'ram', num: 2, x: 36, y: 23, title: '۲. اسلات‌های RAM (DIMM)', bus: 'کانال دوطرفه Data Bus با CPU', desc: 'چهار شیار عمودی در بالای سوکت CPU برای نصب ماژول‌های حافظه DDR4 یا DDR5. نصب دو رم در اسلات‌های هم‌رنگ (مثلاً ۲ و ۴) حالت Dual-Channel را فعال و سرعت را بیشتر می‌کند.' },
      { id: 'slots', num: 3, x: 60, y: 56, title: '۳. اسلات‌های توسعه (PCIe x16 / x1)', bus: 'خطوط پرسرعت PCI Express Bus', desc: 'شیارهای افقی (اسلات تقویت‌شده نقره‌ای برای کارت گرافیک x16 و شیارهای کوچک‌تر x1 برای کارت صدا، شبکه یا کپچر ویدیو).' },
      { id: 'battery', num: 4, x: 66.5, y: 80.5, title: '۴. باتری پشتیبان (CMOS CR2032)', bus: 'تغذیه مستقل ساعت RTC و حافظه CMOS', desc: 'قرص فلزی ۳ ولتی که حتی هنگام کشیدن دوشاخه برق، ساعت و تاریخ سیستم و تنظیمات BIOS را حفظ می‌کند.' },
      { id: 'power', num: 5, x: 42, y: 9, title: '۵. کانکتور برق ۲۴ پین و مدار VRM', bus: 'توزیع ولتاژ تنظیم‌شده ۱۲، ۵ و ۳.۳ ولت', desc: 'برق اصلی را از منبع تغذیه (پاور) می‌گیرد و مدارهای تنظیم ولتاژ اطراف CPU آن را با دقت بالا به پردازنده می‌رسانند.' },
      { id: 'chipset', num: 6, x: 67.5, y: 25, title: '۶. چیپست و گذرگاه‌ها (Buses)', bus: 'هماهنگی گذرگاه‌های Address، Data و Control', desc: 'زیر این هیت‌سینک فلزی چیپست مادربرد قرار دارد که ارتباط بین CPU، پورت‌های USB، SATA و اسلات‌های توسعه را مدیریت می‌کند.' },
      { id: 'io', num: 7, x: 35, y: 88, title: '۷. پنل پورت‌های USB، شبکه و تصویر', bus: 'تراشه‌های Onboard و کنترلرهای ورودی/خروجی', desc: 'پورت‌های پشت کیس شامل USB 2.0/3.x، خروجی HDMI/DP، پورت شبکه RJ-45 و جک‌های صدا روی همین لبه مادربرد قرار دارند.' },
      { id: 'bios', num: 8, x: 78, y: 75, title: '۸. تراشه صدا/BIOS و پایه‌های Jumper', bus: 'تراشه فریم‌ور راه‌انداز و پین‌های Clear CMOS', desc: 'تراشه BIOS اولین تست سلامت قطعات (POST) را انجام می‌دهد و پایه‌های جامپر امکان ریست کردن تنظیمات اشتباه CMOS را فراهم می‌کنند.' }
    ];
    container.innerHTML = `
      <h3>🔌 کاوشگر شماره‌گذاری‌شده قطعات مادربرد و چرخه گذرگاه‌ها</h3>
      <p style="color:var(--text-muted);font-size:0.87rem">روی شماره‌های <strong style="color:var(--accent)">۱ تا ۸</strong> روی تصویر مادربرد یا دکمه‌های متناظر کلیک کنید تا محل دقیق هر قطعه، نقش آن و گذرگاه مرتبط نمایش داده شود.</p>
      <div class="lab-grid" style="grid-template-columns:minmax(0,1.2fr) minmax(260px,0.8fr);align-items:start">
        <div class="lab-box">
          <h4>نقشه شماره‌گذاری‌شده مادربرد (کلیک کنید)</h4>
          <div class="mb-hotspot-wrap">
            <img src="assets/img/motherboard.jpg" alt="Motherboard Hotspots" />
            ${parts.map((p, i) => `
              <button type="button" class="mb-pin ${i === 0 ? 'active' : ''}" data-mb="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${p.title}">
                ${p.num}
              </button>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
            ${parts.map((p, i) => `<button type="button" class="t-btn mb-pick ${i === 0 ? 't-btn-primary' : ''}" data-mb="${p.id}">${p.title}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div id="mbDetailBox" class="lab-box" style="background:var(--bg);border-color:var(--accent)"></div>
          <div class="lab-box">
            <h4>⚡ شبیه‌ساز چرخه ۳ گذرگاه (Bus Cycle)</h4>
            <p style="font-size:0.8rem;color:var(--text-muted);margin:0 0 8px">عملیات خواندن یا نوشتن حافظه را انتخاب کنید تا نقش هر گذرگاه را ببینید:</p>
            <div style="display:flex;gap:6px;margin-bottom:10px">
              <button type="button" class="t-btn t-btn-primary bus-sim-btn" data-op="read">خواندن از RAM (Read)</button>
              <button type="button" class="t-btn bus-sim-btn" data-op="write">نوشتن در RAM (Write)</button>
            </div>
            <div id="busSimOut" style="font-size:0.82rem;line-height:1.85"></div>
          </div>
        </div>
      </div>`;

    const box = container.querySelector('#mbDetailBox');
    const selectPart = (id) => {
      const p = parts.find((x) => x.id === id) || parts[0];
      container.querySelectorAll('.mb-pick').forEach((b) => b.classList.toggle('t-btn-primary', b.dataset.mb === p.id));
      container.querySelectorAll('.mb-pin').forEach((pin) => pin.classList.toggle('active', pin.dataset.mb === p.id));
      box.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
          <span class="badge badge-accent">بخش شماره ${p.num}</span>
          <span class="badge badge-soft">${p.bus}</span>
        </div>
        <h4 style="margin:0 0 6px;color:var(--accent)">${p.title}</h4>
        <p style="margin:0;font-size:0.88rem">${p.desc}</p>`;
    };
    container.querySelectorAll('.mb-pick, .mb-pin').forEach((el) => {
      el.addEventListener('click', () => selectPart(el.dataset.mb));
    });
    selectPart('socket');

    const busOut = container.querySelector('#busSimOut');
    const renderBusOp = (op) => {
      container.querySelectorAll('.bus-sim-btn').forEach((b) => b.classList.toggle('t-btn-primary', b.dataset.op === op));
      if (op === 'read') {
        busOut.innerHTML = `
          <div><strong style="color:var(--amber)">۱. Address Bus (یک‌طرفه):</strong> CPU آدرس خانه <span class="mono">0x04F2</span> را روی گذرگاه آدرس می‌گذارد.</div>
          <div><strong style="color:var(--emerald)">۲. Control Bus (فرمان):</strong> واحد کنترل سیگنال <span class="mono">MEM_READ</span> را فعال می‌کند.</div>
          <div><strong style="color:var(--accent)">۳. Data Bus (دوطرفه):</strong> محتوای آن خانه از RAM به داخل ثبات CPU منتقل می‌شود.</div>`;
      } else {
        busOut.innerHTML = `
          <div><strong style="color:var(--amber)">۱. Address Bus (یک‌طرفه):</strong> CPU آدرس مقصد <span class="mono">0x08A0</span> را مشخص می‌کند.</div>
          <div><strong style="color:var(--accent)">۲. Data Bus (دوطرفه):</strong> داده جدید از ثبات CPU روی گذرگاه داده قرار می‌گیرد.</div>
          <div><strong style="color:var(--emerald)">۳. Control Bus (فرمان):</strong> سیگنال <span class="mono">MEM_WRITE</span> صادر شده و داده در RAM ذخیره می‌شود.</div>`;
      }
    };
    container.querySelectorAll('.bus-sim-btn').forEach((b) => b.addEventListener('click', () => renderBusOp(b.dataset.op)));
    renderBusOp('read');
    return;
  }

  if (labId === 'signal') {
    container.innerHTML = `
      <h3>📡 آزمایشگاه نرخ انتقال داده (Transfer Rate) و تفاوت Mbps با MB/s</h3>
      <div class="lab-grid">
        <div class="lab-box">
          <h4>تنظیم سرعت اینترنت و حجم فایل</h4>
          <label>سرعت اینترنت (Mbps - مگابیت بر ثانیه): <strong id="spdLbl">16 Mbps</strong></label>
          <input id="spdRange" type="range" min="1" max="200" value="16" style="width:100%;margin:6px 0 14px" />
          <label>حجم فایل دانلودی (MB - مگابایت): <strong id="szLbl">200 MB</strong></label>
          <input id="szRange" type="range" min="10" max="4000" step="10" value="200" style="width:100%;margin-top:6px" />
        </div>
        <div class="lab-box">
          <h4>محاسبه سرعت واقعی و زمان دانلود</h4>
          <div id="sigOut" style="font-size:0.9rem;line-height:2"></div>
        </div>
      </div>`;
    const sR = container.querySelector('#spdRange');
    const fR = container.querySelector('#szRange');
    const calc = () => {
      const mbps = parseInt(sR.value, 10);
      const mb = parseInt(fR.value, 10);
      container.querySelector('#spdLbl').textContent = mbps + ' Mbps';
      container.querySelector('#szLbl').textContent = mb + ' MB';
      const MBps = mbps / 8;
      const secs = mb / MBps;
      const mins = Math.floor(secs / 60);
      const rem = Math.round(secs % 60);
      container.querySelector('#sigOut').innerHTML = `
        <div>سرعت اعلامی شرکت اینترنت: <strong class="mono">${mbps} Mbps</strong></div>
        <div>سرعت واقعی دانلود (تقسیم بر ۸): <strong class="mono" style="color:var(--emerald)">${MBps.toFixed(2)} MB/s</strong></div>
        <div>زمان تخمینی دانلود ${mb} MB: <strong style="color:var(--accent)">${mins > 0 ? mins + ' دقیقه و ' : ''}${rem} ثانیه</strong></div>`;
    };
    sR.addEventListener('input', calc);
    fR.addEventListener('input', calc);
    calc();
    return;
  }

  if (labId === 'security') {
    container.innerHTML = `
      <h3>🔐 آزمایشگاه رمزگذاری (Encryption) و سنجش قدرت رمز عبور</h3>
      <div class="lab-grid">
        <div class="lab-box">
          <h4>شبیه‌ساز رمزگذاری متقارن (سزار + کلید)</h4>
          <label>متن آشکار (Plaintext):</label>
          <input id="encPlain" class="lab-input" value="Salam Computer 2026" style="margin:6px 0 10px" />
          <label>کلید جابه‌جایی (Key): <strong id="encKeyLbl">5</strong></label>
          <input id="encKey" type="range" min="1" max="20" value="5" style="width:100%;margin:6px 0 10px" />
          <div>متن رمزنگاری‌شده (Ciphertext):</div>
          <div id="encCipher" class="mono" style="margin-top:6px;padding:10px;border-radius:8px;background:var(--bg);color:var(--emerald);word-break:break-all"></div>
        </div>
        <div class="lab-box">
          <h4>سنجش قدرت رمز عبور</h4>
          <input id="pwdTest" class="lab-input" type="text" placeholder="یک رمز نمونه بنویسید (مثل My@Home2026!)" style="margin-bottom:10px" />
          <div id="pwdScoreBox" style="font-size:0.86rem;line-height:1.9"></div>
        </div>
      </div>`;
    const pEl = container.querySelector('#encPlain');
    const kEl = container.querySelector('#encKey');
    const runEnc = () => {
      const k = parseInt(kEl.value, 10);
      container.querySelector('#encKeyLbl').textContent = k;
      const out = pEl.value.split('').map((ch) => String.fromCharCode(ch.charCodeAt(0) + k)).join('');
      container.querySelector('#encCipher').textContent = out;
    };
    pEl.addEventListener('input', runEnc);
    kEl.addEventListener('input', runEnc);
    runEnc();

    const pwdEl = container.querySelector('#pwdTest');
    const checkPwd = () => {
      const v = pwdEl.value;
      const checks = [
        { ok: v.length >= 10, t: 'حداقل ۱۰ کاراکتر' },
        { ok: /[A-Z]/.test(v) && /[a-z]/.test(v), t: 'ترکیب حروف بزرگ و کوچک انگلیسی' },
        { ok: /\d/.test(v), t: 'وجود عدد' },
        { ok: /[^A-Za-z0-9]/.test(v), t: 'وجود نماد (!@#$%)' }
      ];
      const score = checks.filter((c) => c.ok).length;
      const labels = ['خیلی ضعیف', 'ضعیف', 'متوسط', 'خوب', 'عالی و امن'];
      container.querySelector('#pwdScoreBox').innerHTML =
        `<div>سطح امنیت: <strong style="color:${score >= 3 ? 'var(--emerald)' : 'var(--rose)'}">${labels[score]}</strong></div>` +
        checks.map((c) => `<div>${c.ok ? '✅' : '⬜'} ${c.t}</div>`).join('');
    };
    pwdEl.addEventListener('input', checkPwd);
    checkPwd();
    return;
  }

  if (labId === 'ergonomics') {
    container.innerHTML = `
      <h3>🪑 تنظیم‌کننده تعاملی ارگونومی میز کار</h3>
      <div class="lab-grid">
        <div class="lab-box">
          <h4>تنظیم وضعیت خودتان</h4>
          <label>فاصله چشم تا مانیتور: <strong id="ergDistLbl">60 cm</strong></label>
          <input id="ergDist" type="range" min="25" max="100" value="60" style="width:100%;margin:4px 0 10px" />
          <label>زاویه آرنج هنگام تایپ: <strong id="ergElbowLbl">90°</strong></label>
          <input id="ergElbow" type="range" min="50" max="140" value="90" style="width:100%;margin:4px 0 10px" />
          <label>موقعیت پنجره نسبت به مانیتور:</label>
          <select id="ergLight" class="lab-select" style="margin-top:6px">
            <option value="side" selected>عمود بر مانیتور (از کنار)</option>
            <option value="back">مستقیم پشت سر کاربر (بازتاب روی صفحه)</option>
            <option value="front">مستقیم پشت مانیتور (خیرگی چشم)</option>
          </select>
        </div>
        <div class="lab-box">
          <h4>ارزیابی سلامت و ارگونومی</h4>
          <div id="ergReport" style="font-size:0.88rem;line-height:1.9"></div>
        </div>
      </div>`;
    const dEl = container.querySelector('#ergDist');
    const eEl = container.querySelector('#ergElbow');
    const lEl = container.querySelector('#ergLight');
    const evalErg = () => {
      const dist = parseInt(dEl.value, 10);
      const elbow = parseInt(eEl.value, 10);
      const light = lEl.value;
      container.querySelector('#ergDistLbl').textContent = dist + ' cm';
      container.querySelector('#ergElbowLbl').textContent = elbow + '°';
      let pts = 0;
      const msgs = [];
      if (dist >= 50 && dist <= 75) { pts += 35; msgs.push('✅ فاصله چشم تا مانیتور ایده‌آل است (۵۰ تا ۷۵ سانتی‌متر).'); }
      else msgs.push('⚠️ فاصله مانیتور باید حدود طول یک دست باز (۵۰ تا ۷۵ سانتی‌متر) باشد.');
      if (elbow >= 85 && elbow <= 105) { pts += 35; msgs.push('✅ زاویه آرنج ۹۰ درجه است و فشار از روی مچ و شانه برداشته شده.'); }
      else msgs.push('⚠️ ارتفاع صندلی یا میز را طوری تنظیم کنید که آرنج نزدیک ۹۰ تا ۱۰۰ درجه و مچ صاف باشد.');
      if (light === 'side') { pts += 30; msgs.push('✅ زاویه نور از کنار عالی است و روی صفحه بازتاب نمی‌اندازد.'); }
      else msgs.push('⚠️ نور پشت سر یا روبه‌رو باعث خیرگی چشم و سردرد می‌شود؛ میز را عمود بر پنجره بچینید.');
      container.querySelector('#ergReport').innerHTML =
        `<div style="font-size:1.1rem;margin-bottom:8px">امتیاز ارگونومی: <strong style="color:${pts >= 80 ? 'var(--emerald)' : 'var(--amber)'}">${pts} از ۱۰۰</strong></div>` +
        msgs.map((m) => `<div>${m}</div>`).join('');
    };
    dEl.addEventListener('input', evalErg);
    eEl.addEventListener('input', evalErg);
    lEl.addEventListener('change', evalErg);
    evalErg();
    return;
  }

  if (labId === 'buyer') {
    const profiles = {
      office: {
        title: '🏢 کاربری اداری، حسابداری و دفتری',
        tiers: {
          eco: {
            priceRange: 'حدود ۵۰۰ تا ۷۰۰ دلار (اقتصادی · مصرف پایه)',
            powerBadge: 'توان پایه اداری (1×)',
            cpu: 'Intel Core i3-14100 (نسل ۱۴ · ۴ هسته) یا AMD Ryzen 5 5500 / Ryzen 3 5300G (سوکت AM4 اقتصادی)',
            gpu: 'گرافیک مجتمع درون پردازنده (Intel UHD 730 یا Radeon Vega) — بدون کارت مجزا',
            ram: '16GB DDR4-3200 (2×8GB) — استاندارد جدید پایان ۲۰۲۶ حتی برای سیستم اداری روان',
            storage: '512GB NVMe M.2 SSD (PCIe Gen3)',
            psu: '400W تا 450W با استاندارد 80 Plus White/Bronze',
            display: 'مانیتور 22 تا 24 اینچ Full HD (1080p) پنل IPS مات (60-75Hz)',
            tip: 'با وجود قیمت اقتصادی، رم 16GB و SSD NVMe باعث می‌شود ویندوز و اکسل سال‌ها بدون کندی کار کنند.'
          },
          mid: {
            priceRange: 'حدود ۸۵۰ تا ۱۲۰۰ دلار (استاندارد · ۲ تا ۳ برابر قوی‌تر)',
            powerBadge: 'توان استاندارد چندوظیفه‌ای (2.5×)',
            cpu: 'Intel Core Ultra 5 245 / 225 (نسل Core Ultra 200S · سوکت LGA1851) یا AMD Ryzen 5 8600G / 9600X (نسل Zen 5)',
            gpu: 'گرافیک مجتمع قدرتمند نسل جدید (Intel Arc iGPU / Radeon 760M) با خروجی همزمان ۳ مانیتور 4K',
            ram: '32GB DDR5-5600 (2×16GB) — آماده برای ده‌ها تب مرورگر و دیتابیس‌های حسابداری سنگین',
            storage: '1TB NVMe Gen4 SSD (سرعت بالای 5000 MB/s)',
            psu: '550W 80 Plus Bronze',
            display: 'مانیتور 27 اینچ QHD (1440p) IPS یا دو مانیتور 24 اینچ بدون پرش (Flicker-Free)',
            tip: 'جهش به پلتفرم DDR5 و Core Ultra / Ryzen 9000 عمر مفید سیستم اداری شما را تا ۶ سال تضمین می‌کند.'
          },
          pro: {
            priceRange: 'حدود ۱۷۰۰ تا ۲۳۰۰ دلار (حرفه‌ای · رده سازمانی و مالی عظیم)',
            powerBadge: 'توان ورک‌استیشن دفتری (5×)',
            cpu: 'Intel Core Ultra 7 265K (۲۰ هسته هیبرید) یا AMD Ryzen 7 9700X (۸ هسته Zen 5)',
            gpu: 'Intel Arc B580 (12GB) یا NVIDIA RTX 5060 (8GB GDDR7) برای چند مانیتور 4K و تحلیل سریع BI',
            ram: '64GB DDR5-6000 (2×32GB) برای اکسل‌های چندصدهزار ردیفی، SQL محلی و داشبوردهای تحلیلی',
            storage: '2TB NVMe Gen4 SSD + سیستم بک‌آپ RAID/ابری',
            psu: '650W 80 Plus Gold',
            display: 'دو مانیتور 27 اینچ 4K IPS یا مانیتور فوق‌عریض 34 اینچ WQHD',
            tip: 'این رده برای مدیران مالی، تحلیلگران داده سازمانی و دفاتری است که یک ثانیه مکث هم قابل قبول نیست.'
          }
        }
      },
      student: {
        title: '🎓 دانشجویی، تحقیقاتی و کاربری عمومی',
        tiers: {
          eco: {
            priceRange: 'حدود ۴۸۰ تا ۷۰۰ دلار (لپ‌تاپ/سیستم اقتصادی دانشجویی)',
            powerBadge: 'توان پایه آموزشی (1×)',
            cpu: 'Intel Core i3-1315U / Core 3 100U یا AMD Ryzen 5 7520U / 5600 (لپ‌تاپ سبک پایه)',
            gpu: 'گرافیک مجتمع Intel UHD / Radeon 610M',
            ram: '16GB DDR4/LPDDR5 (در پایان ۲۰۲۶ خرید لپ‌تاپ 8GB توصیه نمی‌شود)',
            storage: '512GB NVMe SSD',
            psu: 'لپ‌تاپ با شارژر USB-C PD 65W و باتری ۵۰+ وات‌ساعت',
            display: '14 یا 15.6 اینچ Full HD IPS مات (ضدبازتاب نور کلاس)',
            tip: 'در بودجه اقتصادی حتماً رم ۱۶ گیگ و پنل IPS را به ظاهر فلزی یا کیبورد رنگی ترجیح دهید.'
          },
          mid: {
            priceRange: 'حدود ۹۵۰ تا ۱۴۰۰ دلار (استاندارد · ۲.۵ برابر سریع‌تر + گرافیک مجزا)',
            powerBadge: 'توان استاندارد مهندسی/دانشجویی (2.5×)',
            cpu: 'Intel Core Ultra 5 225H/250K یا AMD Ryzen 7 8845HS / Ryzen 5 9600X',
            gpu: 'لپ‌تاپ/دسکتاپ با NVIDIA RTX 5050 / RTX 5060 (8GB GDDR7) یا Radeon 780M iGPU',
            ram: '16GB تا 32GB DDR5 / LPDDR5X',
            storage: '1TB NVMe Gen4 SSD',
            psu: 'وزن زیر ۱.۷ کیلوگرم با باتری ۸-۱۰ ساعته (لپ‌تاپ) یا پاور 600W (دسکتاپ)',
            display: '14 یا 16 اینچ نسبت 16:10 (1920×1200 یا 2.5K) پنل IPS با روشنایی 350+ نیت',
            tip: 'مناسب دانشجویان رشته‌های مهندسی، معماری سبک، متلب و برنامه‌نویسی بدون افت باتری.'
          },
          pro: {
            priceRange: 'حدود ۱۸۰۰ تا ۲۷۰۰ دلار (پرچم‌دار پژوهش و تحصیلات تکمیلی)',
            powerBadge: 'توان حرفه‌ای (5×)',
            cpu: 'Intel Core Ultra 7 265H/270K Plus یا Apple M4 Pro / AMD Ryzen AI 9 HX 370 / 9800X3D',
            gpu: 'NVIDIA RTX 5060 Ti 16GB / RTX 5070 (12GB GDDR7) یا GPU یکپارچه پرقدرت سری M4 Pro',
            ram: '32GB تا 48GB DDR5 / Unified Memory',
            storage: '2TB NVMe Gen4 SSD',
            psu: 'باتری ۱۲+ ساعته در مک‌بوک/اولترابوک یا پاور 750W Gold در دسکتاپ',
            display: '14/16 اینچ OLED یا Liquid Retina XDR 120Hz با دقت رنگ ۱۰۰٪ P3',
            tip: 'برای پژوهشگران دکتری و ارشد که همزمان شبیه‌سازی، مدل‌سازی و تدوین علمی انجام می‌دهند.'
          }
        }
      },
      prog: {
        title: '💻 برنامه‌نویسی، شبکه و توسعه نرم‌افزار',
        tiers: {
          eco: {
            priceRange: 'حدود ۶۵۰ تا ۸۵۰ دلار (اقتصادی کدنویسی وب و موبایل)',
            powerBadge: '۶ تا ۱۰ هسته پایه (1×)',
            cpu: 'AMD Ryzen 5 7500F / 9600X (۶ هسته Zen 4/5) یا Intel Core i5-14400F',
            gpu: 'گرافیک مجتمع یا کارت اقتصادی Intel Arc B570 (10GB) / RTX 3050 فقط برای تصویر چندمانیتوره',
            ram: '16GB DDR5-5600 (حداقل برای مرورگر + IDE)',
            storage: '1TB NVMe Gen4 SSD',
            psu: '550W 80 Plus Bronze',
            display: 'مانیتور 24 اینچ IPS FHD (خوانایی شفاف کد)',
            tip: 'روی سوکت AM5 یا LGA1851 ببندید تا سال آینده راحت رم و CPU را ارتقا دهید.'
          },
          mid: {
            priceRange: 'حدود ۱۲۰۰ تا ۱۶۵۰ دلار (استاندارد تیم‌های توسعه · ۲.۵× سریع‌تر)',
            powerBadge: '۱۲ تا ۱۸ هسته (2.5×)',
            cpu: 'Intel Core Ultra 5 250K Plus (۱۸ هسته) یا AMD Ryzen 7 9700X (۸ هسته Zen 5 پرقدرت)',
            gpu: 'NVIDIA RTX 5060 Ti (نسخه 16GB GDDR7) یا AMD RX 9060 XT 16GB برای تست AI محلی و شبیه‌ساز',
            ram: '32GB DDR5-6000 (2×16GB) — نقطه طلایی برای Docker، کانتینرها و Android Studio',
            storage: '2TB NVMe Gen4 SSD (سرعت 7000 MB/s)',
            psu: '650W تا 750W 80 Plus Gold',
            display: 'مانیتور 27 اینچ QHD (2560×1440) یا دو مانیتور 24 اینچ (افقی + عمودی)',
            tip: 'کاهش زمان Build و اجرای بی‌مکث داکر و ماشین مجازی با 32GB DDR5 و SSD Gen4.'
          },
          pro: {
            priceRange: 'حدود ۲۶۰۰ تا ۳۸۰۰ دلار (حرفه‌ای کلود، کامپایل سنگین و DevOps)',
            powerBadge: '۱۶ تا ۲۴ هسته پرچم‌دار (5×)',
            cpu: 'AMD Ryzen 9 9950X (۱۶ هسته / ۳۲ رشته Zen 5) یا Intel Core Ultra 9 285K (۲۴ هسته)',
            gpu: 'NVIDIA RTX 5070 Ti (16GB) یا RTX 5080 (16GB GDDR7) برای شتاب‌دهی GPU و AI محلی',
            ram: '64GB تا 96GB DDR5-6000',
            storage: '4TB NVMe Gen4/Gen5 SSD (یک درایو 2TB سیستم + یک 2TB پروژه/VM)',
            psu: '850W 80 Plus Gold (ATX 3.1)',
            display: 'دو مانیتور 27 اینچ 4K IPS یا یک 40 اینچ 5K2K عریض',
            tip: 'در پروژه‌های میکروسرویس و کامپایل C++/Rust، ۱۶ هسته واقعی Ryzen 9 9950X زمان انتظار را به یک‌چهارم می‌رساند.'
          }
        }
      },
      design: {
        title: '🎨 طراحی گرافیک، معماری و تدوین ویدیو',
        tiers: {
          eco: {
            priceRange: 'حدود ۷۵۰ تا ۹۸۰ دلار (شروع طراحی دو‌بعدی و تدوین 1080p)',
            powerBadge: 'توان پایه رندر (1×)',
            cpu: 'Intel Core i5-14400 / Core Ultra 5 225 یا AMD Ryzen 5 9600X',
            gpu: 'NVIDIA RTX 5060 (8GB GDDR7) یا Intel Arc B580 (12GB) — رمزگشایی سخت‌افزاری H.265/AV1',
            ram: '32GB DDR5 (در پایان ۲۰۲۶ برای فتوشاپ و پریمیر کمتر از ۳۲ گیگ محدودیت می‌آورد)',
            storage: '1TB NVMe Gen4 SSD',
            psu: '600W 80 Plus Bronze',
            display: 'مانیتور 24 یا 27 اینچ IPS با پوشش ۱۰۰٪ sRGB',
            tip: 'کارت RTX 5060 با انکودر نسل نهم انویدیا (NVENC) خروجی تدوین 1080p و 4K سبک را بسیار سریع می‌کند.'
          },
          mid: {
            priceRange: 'حدود ۱۵۰۰ تا ۲۰۰۰ دلار (استاندارد استودیویی · ۳× قدرت رندر)',
            powerBadge: 'رندر 4K و سه‌بعدی روان (3×)',
            cpu: 'Intel Core Ultra 7 265K / 270K Plus (۲۰ هسته با QuickSync) یا AMD Ryzen 7 9700X',
            gpu: 'NVIDIA RTX 5070 (12GB GDDR7) یا RTX 5060 Ti (16GB GDDR7) — شتاب کامل CUDA در Blender و Adobe',
            ram: '64GB DDR5-6000 (2×32GB) — ایده‌آل برای تایم‌لاین‌های شلوغ After Effects و Lumion',
            storage: '2TB NVMe Gen4 (پروژه) + 1TB NVMe (Scratch Disk) + 4TB HDD آرشیو',
            psu: '750W 80 Plus Gold',
            display: 'مانیتور 27 اینچ 4K IPS کالیبره‌شده (پوشش 95%+ DCI-P3 و 100% sRGB)',
            tip: 'وجود موتور QuickSync در Core Ultra 7 در کنار RTX 5070 تدوین فایل‌های 10-bit 4:2:2 را فوق‌العاده روان می‌کند.'
          },
          pro: {
            priceRange: 'حدود ۳۲۰۰ تا ۵۰۰۰+ دلار (ورک‌استیشن سینمایی و معماری عظیم)',
            powerBadge: 'رندر سه‌بعدی و 8K بدون مکث (7×)',
            cpu: 'AMD Ryzen 9 9950X / 9950X3D (۱۶ هسته قدرتمند) یا Intel Core Ultra 9 285K',
            gpu: 'NVIDIA RTX 5080 (16GB GDDR7) تا پرچم‌دار بی‌رقیب RTX 5090 (32GB GDDR7)',
            ram: '96GB تا 128GB DDR5',
            storage: '4TB NVMe Gen5/Gen4 پرسرعت + NAS یا آرایه آرشیو 8TB+',
            psu: '1000W تا 1200W 80 Plus Gold/Platinum (استاندارد ATX 3.1 با کابل 12V-2x6)',
            display: 'مانیتور 32 اینچ 4K OLED یا ProArt کالیبره کارخانه‌ای (Delta E < 1.5)',
            tip: 'حافظه 32GB VRAM در RTX 5090 صحنه‌های غول‌پیکر Unreal Engine 5، معماری و تدوین RAW 8K را یکجا در حافظه نگه می‌دارد.'
          }
        }
      },
      gamer: {
        title: '🎮 بازی‌های ویدیویی (Gaming) و استریم',
        tiers: {
          eco: {
            priceRange: 'حدود ۷۰۰ تا ۹۵۰ دلار (گیمینگ 1080p با فریم بالا · مرجع Tom\'s Hardware 2026)',
            powerBadge: '1080p High/Ultra (1×)',
            cpu: 'AMD Ryzen 5 7500X3D / 9600X یا Intel Core Ultra 5 245K / 250K Plus',
            gpu: 'NVIDIA RTX 5060 (8GB GDDR7 · با DLSS 4) یا AMD Radeon RX 9060 XT (8GB/16GB · با FSR 4) یا Arc B580',
            ram: '16GB تا 32GB DDR5-6000',
            storage: '1TB NVMe Gen4 SSD',
            psu: '600W تا 650W 80 Plus Gold/Bronze',
            display: 'مانیتور 24 اینچ Full HD (1080p) با نرخ 165Hz / 180Hz پنل Fast IPS',
            tip: 'طبق بررسی‌های پایان ۲۰۲۶، اگر می‌توانید نسخه 16GB کارت RX 9060 XT یا RTX 5060 Ti 16GB را بگیرید تا در بازی‌های ۲۰۲۷ کم نیاورید.'
          },
          mid: {
            priceRange: 'حدود ۱۴۰۰ تا ۱۸۵۰ دلار (گیمینگ 1440p 120+ FPS · نقطه شیرین بازار ۲۰۲۶)',
            powerBadge: '1440p Ultra + Ray Tracing (2.5×)',
            cpu: 'AMD Ryzen 7 7800X3D یا Ryzen 7 9700X / Intel Core Ultra 7 270K Plus',
            gpu: 'NVIDIA RTX 5070 (12GB GDDR7) یا AMD Radeon RX 9070 (16GB GDDR6) — تعادل عالی قیمت و فریم 2K',
            ram: '32GB DDR5-6000 CL30 (2×16GB)',
            storage: '2TB NVMe Gen4 SSD',
            psu: '750W 80 Plus Gold (ATX 3.1)',
            display: 'مانیتور 27 اینچ QHD (2560×1440) با نرخ 180Hz تا 240Hz',
            tip: 'طبق بنچمارک TechSpot در پایان ۲۰۲۶، RX 9070 با 16GB VRAM در رزولوشن 1440p برتری حافظه دارد و RTX 5070 با DLSS 4 در Ray Tracing پیشتاز است.'
          },
          pro: {
            priceRange: 'حدود ۲۶۰۰ تا ۴۵۰۰+ دلار (گیمینگ 4K Ultra و استریم همزمان بدون سازش)',
            powerBadge: '4K Native / 240Hz Esports (5×)',
            cpu: 'AMD Ryzen 7 9800X3D یا 9850X3D (قهرمان شماره ۱ بازی در رده‌بندی Tom\'s Hardware نوامبر ۲۰۲۶) یا Ryzen 9 9950X3D',
            gpu: 'NVIDIA RTX 5070 Ti (16GB) / RTX 5080 (16GB GDDR7) / RTX 5090 (32GB) یا AMD RX 9070 XT (16GB)',
            ram: '32GB تا 64GB DDR5-6000 CL30',
            storage: '2TB تا 4TB NVMe Gen4/Gen5 SSD',
            psu: '850W تا 1000W 80 Plus Gold/Platinum (ATX 3.1)',
            display: 'مانیتور 27/32 اینچ 4K 240Hz یا 1440p 360Hz پنل QD-OLED',
            tip: 'تراشه‌های 3D V-Cache با ۹۶ مگابایت کش L3 (مانند 9800X3D / 9850X3D) پایین‌ترین افت فریم (1% Low) را در جهان می‌دهند.'
          }
        }
      },
      ai: {
        title: '🤖 هوش مصنوعی، LLM محلی و علم داده',
        tiers: {
          eco: {
            priceRange: 'حدود ۹۵۰ تا ۱۲۵۰ دلار (شروع اجرای مدل‌های محلی تا 8B-14B پارامتر)',
            powerBadge: '16GB VRAM پایه AI (1×)',
            cpu: 'AMD Ryzen 5 9600X یا Intel Core Ultra 5 245K',
            gpu: 'NVIDIA RTX 5060 Ti (حتماً نسخه 16GB GDDR7) — در هوش مصنوعی 8GB کافی نیست!',
            ram: '32GB DDR5',
            storage: '1TB تا 2TB NVMe Gen4 SSD (مدل‌های AI هر کدام ۵ تا ۳۰ گیگابایت حجم دارند)',
            psu: '650W 80 Plus Gold',
            display: 'مانیتور 27 اینچ QHD IPS',
            tip: 'در پایان ۲۰۲۶ حداقل منطقی برای اجرای راحت مدل‌های LLM و تولید تصویر محلی، کارت 16GB VRAM از انویدیا است.'
          },
          mid: {
            priceRange: 'حدود ۲۰۰۰ تا ۲۸۰۰ دلار (استاندارد مهندسی AI و Fine-Tuning متوسط)',
            powerBadge: 'توان Tensor نسل جدید (3×)',
            cpu: 'AMD Ryzen 9 9900X / Ryzen 7 9700X یا Intel Core Ultra 7 265K',
            gpu: 'NVIDIA RTX 5070 Ti (16GB) یا RTX 5080 (16GB GDDR7 با هسته‌های Tensor نسل پنجم و پشتیبانی FP4)',
            ram: '64GB DDR5-6000',
            storage: '2TB تا 4TB NVMe Gen4 SSD',
            psu: '850W 80 Plus Gold',
            display: 'مانیتور 27/32 اینچ 4K IPS',
            tip: 'پشتیبانی ذاتی از دقت عددی FP4 در معماری Blackwell (سری RTX 50) سرعت استنتاج مدل‌های بزرگ را دو برابر می‌کند.'
          },
          pro: {
            priceRange: 'حدود ۴۲۰۰ تا ۶۵۰۰+ دلار (ورک‌استیشن آموزش مدل و استنتاج 70B)',
            powerBadge: '32GB VRAM پرچم‌دار (8×)',
            cpu: 'AMD Ryzen 9 9950X (۱۶ هسته) یا سری Threadripper',
            gpu: 'NVIDIA RTX 5090 (32GB GDDR7 · پهنای باند 1.79 TB/s) یا دو کارت ورک‌استیشن',
            ram: '128GB DDR5',
            storage: '4TB تا 8TB NVMe Gen5/Gen4 SSD',
            psu: '1200W تا 1600W 80 Plus Platinum (ATX 3.1)',
            display: 'مانیتور 32 اینچ 4K + کیس فول‌تاور با جریان هوای صنعتی',
            tip: 'فقط یک RTX 5090 با ۳۲ گیگابایت حافظه GDDR7 مدل‌های ۳۰ تا ۷۰ میلیارد پارامتری کوانتایزشده را مستقیماً در GPU جا می‌دهد.'
          }
        }
      }
    };

    let selectedProf = 'office';
    let selectedTier = 'mid';

    container.innerHTML = `
      <h3>🛒 مشاور هوشمند و دقیق انتخاب کامپیوتر (استاندارد پایان سال ۲۰۲۶)</h3>
      <p style="color:var(--text-muted);font-size:0.87rem">پیشنهادها بر اساس رتبه‌بندی سخت‌افزار پایان سال ۲۰۲۶ (<span class="mono">Tom's Hardware &amp; TechSpot Nov 2026</span>) و با تفکیک دقیق قدرت و بودجه طراحی شده‌اند:</p>
      <div class="lab-box" style="margin-bottom:14px">
        <div style="font-weight:700;font-size:0.85rem;margin-bottom:8px">۱. کاربری اصلی خود را انتخاب کنید:</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">
          ${Object.keys(profiles).map((k) => `<button type="button" class="t-btn buyer-btn ${k === selectedProf ? 't-btn-primary' : ''}" data-prof="${k}">${profiles[k].title}</button>`).join('')}
        </div>
        <div style="font-weight:700;font-size:0.85rem;margin-bottom:8px">۲. رده بودجه و سطح توان (تفاوت محسوس قدرت و قیمت):</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="t-btn tier-btn" data-tier="eco">💰 اقتصادی (شروع استاندارد · 1×)</button>
          <button type="button" class="t-btn t-btn-primary tier-btn" data-tier="mid">⚖️ استاندارد / متعادل (۲.۵× قوی‌تر)</button>
          <button type="button" class="t-btn tier-btn" data-tier="pro">🚀 حرفه‌ای / پرچم‌دار (۵× تا ۸× قوی‌تر)</button>
        </div>
      </div>
      <div id="buyerOut" class="lab-box"></div>`;

    const out = container.querySelector('#buyerOut');
    const tierNames = { eco: 'رده اقتصادی', mid: 'رده استاندارد', pro: 'رده حرفه‌ای' };
    const renderBuyer = () => {
      const p = profiles[selectedProf];
      const d = p.tiers[selectedTier];
      out.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <h4 style="margin:0;color:var(--accent)">${p.title} · ${tierNames[selectedTier]}</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge badge-accent">${d.powerBadge}</span>
            <span class="badge badge-soft">${d.priceRange}</span>
          </div>
        </div>
        <div class="buyer-spec-grid">
          <div class="buyer-spec-item">
            <div class="spec-lbl">🧠 پردازنده (CPU و نسل پایان ۲۰۲۶)</div>
            <div class="spec-val">${d.cpu}</div>
          </div>
          <div class="buyer-spec-item">
            <div class="spec-lbl">🎮 کارت گرافیک (محدوده مدل و VRAM)</div>
            <div class="spec-val">${d.gpu}</div>
          </div>
          <div class="buyer-spec-item">
            <div class="spec-lbl">⚡ حافظه رم (RAM)</div>
            <div class="spec-val">${d.ram}</div>
          </div>
          <div class="buyer-spec-item">
            <div class="spec-lbl">💾 فضای ذخیره‌سازی (NVMe SSD)</div>
            <div class="spec-val">${d.storage}</div>
          </div>
          <div class="buyer-spec-item">
            <div class="spec-lbl">🔌 منبع تغذیه / باتری (PSU)</div>
            <div class="spec-val">${d.psu}</div>
          </div>
          <div class="buyer-spec-item">
            <div class="spec-lbl">🖥️ نمایشگر پیشنهادی</div>
            <div class="spec-val">${d.display}</div>
          </div>
        </div>
        <div style="margin-top:12px;padding:10px 12px;border-radius:9px;background:var(--bg);border:1px dashed var(--accent);font-size:0.86rem">
          💡 <strong>توصیه تخصصی این رده:</strong> ${d.tip}
        </div>`;
    };

    container.querySelectorAll('.buyer-btn').forEach((b) => {
      b.addEventListener('click', () => {
        selectedProf = b.dataset.prof;
        container.querySelectorAll('.buyer-btn').forEach((x) => x.classList.toggle('t-btn-primary', x.dataset.prof === selectedProf));
        renderBuyer();
      });
    });
    container.querySelectorAll('.tier-btn').forEach((b) => {
      b.addEventListener('click', () => {
        selectedTier = b.dataset.tier;
        container.querySelectorAll('.tier-btn').forEach((x) => x.classList.toggle('t-btn-primary', x.dataset.tier === selectedTier));
        renderBuyer();
      });
    });
    renderBuyer();
  }
};
