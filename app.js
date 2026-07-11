/* ==========================================================================
   SADA APP LOGIC - Core Controller & Media Parser
   ========================================================================== */

const DEFAULT_STATE = {
    // Step 1: Cover Page
    campaignTitle: "",
    campaignObjectiveBrief: "",
    targetAge: "",
    campaignDuration: "",
    teamMembers: "",
    deliveryDate: "",
    publishDate: "",

    // Step 2: Strategy (Phase 1)
    qStudentsMessage: "",
    qCampaignMeans: "",
    qMarketingWay: "",
    qAdArrival: "",
    qAcademyBenefits: "",
    coreMeanings: "",
    platformAlgorithms: "",

    // Step 3: Schedule (Daily Planner)
    schedules: [
        { day: "اليوم الأول", text: "صورة تحفيزية: الانطلاقة والتعريف بقيمة الاستغلال الأمثل للوقت.", imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800", videoUrl: "", teaser: "ترقبوا غداً منشور المعاني الستة..." },
        { day: "اليوم الثاني", text: "تصاميم المعاني: منشورات متتابعة (Carousel) تشرح أهداف الأكاديمية.", imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800", videoUrl: "", teaser: "غداً نكشف الستار عن الفيديو التشويقي..." }
    ],

    // Step 4: Team & Production Roles (Phase 2)
    cultTextPrep: "",
    cultHashtag: "",
    cultDesignCopy: "",
    cultVideoScript: "",
    cultDescriptionOwner: "",
    cultVideoShooters: "",
    mediaDesignPosts: "",
    mediaVideoEditor: "",
    mediaMotivationDesign: "",
    collabMechanism: "",

    // Step 5: Media Catalog (Images & Videos)
    assets: [
        { name: "شعار الحملة الرسمي", type: "صورة", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" },
        { name: "المقطع التشويقي الأول (تيزر)", type: "فيديو", url: "" }
    ],

    // Step 6: Completeness & Wrapping Up (Phase 3)
    cultFinalReview: "",
    listMediaTeam: "",
    listCultTeam: "",
    campaignConclusion: ""
};

let appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
let currentStep = 1;
const TOTAL_STEPS = 6;

// Logger
const log = {
    info: (msg, data = "") => console.log(`[SADA-INFO] ${msg}`, data),
    error: (msg, err = "") => console.error(`[SADA-ERROR] ${msg}`, err)
};

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    log.info("Initializing Sada components...");
    try {
        loadSavedDraft();
        bindEvents();
        setupInteractiveTables();
        updateWizardUI();
        renderPreview();
    } catch (e) {
        log.error("Failed to initialize Sada application", e);
    }
});

// --- Event Listeners ---
function bindEvents() {
    const btnNext = document.getElementById("btn-next");
    const btnPrev = document.getElementById("btn-prev");
    
    if (btnNext) btnNext.addEventListener("click", navigateNext);
    if (btnPrev) btnPrev.addEventListener("click", navigatePrev);

    // Clickable Step Indicators
    document.querySelectorAll(".step-indicator").forEach(el => {
        el.addEventListener("click", (e) => {
            const step = parseInt(e.target.getAttribute("data-step"));
            if (step >= 1 && step <= TOTAL_STEPS) {
                currentStep = step;
                updateWizardUI();
            }
        });
    });

    // Handle standard inputs and textareas
    const formInputs = document.querySelectorAll("#wizard-form input, #wizard-form textarea");
    formInputs.forEach(input => {
        input.addEventListener("input", (e) => {
            const id = e.target.id;
            const stateKey = kebabToCamel(id);
            if (stateKey in appState) {
                appState[stateKey] = e.target.value;
                renderPreview();
                autoSaveDraft();
            }
        });
    });

    // Top action buttons
    document.getElementById("btn-demo").addEventListener("click", loadDemoData);
    document.getElementById("btn-export-json").addEventListener("click", exportDraftJSON);
    document.getElementById("btn-export-md").addEventListener("click", exportMarkdown);
    document.getElementById("btn-print").addEventListener("click", () => window.print());

    // JSON file uploader
    const fileImport = document.getElementById("file-import");
    if (fileImport) {
        fileImport.addEventListener("change", importDraftJSON);
    }
}

// --- Interactive Tables Setup ---
function setupInteractiveTables() {
    // Daily Schedules table row adder
    const btnAddSchedule = document.getElementById("btn-add-schedule");
    if (btnAddSchedule) {
        btnAddSchedule.addEventListener("click", () => {
            appState.schedules.push({ day: `اليوم ${appState.schedules.length + 1}`, text: "", imageUrl: "", videoUrl: "", teaser: "" });
            renderScheduleTableInput();
            renderPreview();
            autoSaveDraft();
        });
    }

    // Media Assets catalog row adder
    const btnAddAsset = document.getElementById("btn-add-asset");
    if (btnAddAsset) {
        btnAddAsset.addEventListener("click", () => {
            appState.assets.push({ name: "", type: "صورة", url: "" });
            renderAssetsTableInput();
            renderPreview();
            autoSaveDraft();
        });
    }
}

// --- Navigation Wizard ---
function navigateNext() {
    if (currentStep < TOTAL_STEPS) {
        currentStep++;
        updateWizardUI();
    } else {
        window.print();
    }
}

function navigatePrev() {
    if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
    }
}

function updateWizardUI() {
    document.querySelectorAll(".wizard-step").forEach(el => el.classList.remove("active"));
    const activeStepEl = document.querySelector(`.wizard-step[data-step="${currentStep}"]`);
    if (activeStepEl) activeStepEl.classList.add("active");

    const progressBar = document.getElementById("progress-bar");
    if (progressBar) {
        progressBar.style.width = `${(currentStep / TOTAL_STEPS) * 100}%`;
    }

    document.querySelectorAll(".step-indicator").forEach(el => {
        const stepNum = parseInt(el.getAttribute("data-step"));
        el.classList.remove("active", "completed");
        if (stepNum === currentStep) {
            el.classList.add("active");
        } else if (stepNum < currentStep) {
            el.classList.add("completed");
        }
    });

    const btnPrev = document.getElementById("btn-prev");
    const btnNext = document.getElementById("btn-next");

    if (btnPrev) btnPrev.style.display = currentStep === 1 ? "none" : "block";
    if (btnNext) {
        btnNext.textContent = currentStep === TOTAL_STEPS ? "🖨️ طباعة الخطة" : "التالي";
    }
}

// --- State to Inputs Syncer ---
function syncStateToInputs() {
    for (const key in appState) {
        const id = camelToKebab(key);
        const el = document.getElementById(id);
        if (el && el.tagName !== "TABLE") {
            el.value = appState[key] || "";
        }
    }
    renderScheduleTableInput();
    renderAssetsTableInput();
}

// Render dynamic inputs in wizard panel for Daily schedules
function renderScheduleTableInput() {
    const tbody = document.querySelector("#tbl-schedules tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.schedules.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><input type="text" class="form-control sched-day" data-index="${index}" value="${escapeHtml(item.day)}" placeholder="مثال: اليوم الأول"></td>
            <td><textarea class="form-control sched-text" data-index="${index}" rows="2" placeholder="وصف المنشور/النص...">${escapeHtml(item.text)}</textarea></td>
            <td><input type="text" class="form-control sched-image" data-index="${index}" value="${escapeHtml(item.imageUrl)}" placeholder="رابط صورة/تصميم..."></td>
            <td><input type="text" class="form-control sched-video" data-index="${index}" value="${escapeHtml(item.videoUrl)}" placeholder="رابط فيديو يوتيوب..."></td>
            <td><input type="text" class="form-control sched-teaser" data-index="${index}" value="${escapeHtml(item.teaser)}" placeholder="التشويق للغد..."></td>
            <td><button type="button" class="btn btn-danger btn-sm btn-del-schedule" data-index="${index}" style="padding: 3px 6px;">❌</button></td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll(".sched-day").forEach(el => el.addEventListener("input", updateScheduleField));
    document.querySelectorAll(".sched-text").forEach(el => el.addEventListener("input", updateScheduleField));
    document.querySelectorAll(".sched-image").forEach(el => el.addEventListener("input", updateScheduleField));
    document.querySelectorAll(".sched-video").forEach(el => el.addEventListener("input", updateScheduleField));
    document.querySelectorAll(".sched-teaser").forEach(el => el.addEventListener("input", updateScheduleField));

    document.querySelectorAll(".btn-del-schedule").forEach(el => {
        el.addEventListener("click", (e) => {
            const index = parseInt(e.target.getAttribute("data-index"));
            appState.schedules.splice(index, 1);
            renderScheduleTableInput();
            renderPreview();
            autoSaveDraft();
        });
    });
}

function updateScheduleField(e) {
    const index = parseInt(e.target.getAttribute("data-index"));
    const val = e.target.value;

    if (e.target.classList.contains("sched-day")) appState.schedules[index].day = val;
    if (e.target.classList.contains("sched-text")) appState.schedules[index].text = val;
    if (e.target.classList.contains("sched-image")) appState.schedules[index].imageUrl = val;
    if (e.target.classList.contains("sched-video")) appState.schedules[index].videoUrl = val;
    if (e.target.classList.contains("sched-teaser")) appState.schedules[index].teaser = val;

    renderPreview();
    autoSaveDraft();
}

// Render dynamic inputs in wizard panel for Media assets catalog
function renderAssetsTableInput() {
    const tbody = document.querySelector("#tbl-assets tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.assets.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><input type="text" class="form-control asset-name" data-index="${index}" value="${escapeHtml(item.name)}" placeholder="شعار، بنر، فيديو تشويقي..."></td>
            <td>
                <select class="form-control asset-type" data-index="${index}">
                    <option value="صورة" ${item.type === "صورة" ? "selected" : ""}>صورة / تصميم</option>
                    <option value="فيديو" ${item.type === "فيديو" ? "selected" : ""}>مقطع فيديو</option>
                    <option value="ملف" ${item.type === "ملف" ? "selected" : ""}>مستند / ملف آخر</option>
                </select>
            </td>
            <td><input type="text" class="form-control asset-url" data-index="${index}" value="${escapeHtml(item.url)}" placeholder="رابط مباشر للمعاينة..."></td>
            <td><button type="button" class="btn btn-danger btn-sm btn-del-asset" data-index="${index}" style="padding: 3px 6px;">❌</button></td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll(".asset-name").forEach(el => el.addEventListener("input", updateAssetField));
    document.querySelectorAll(".asset-type").forEach(el => el.addEventListener("change", updateAssetField));
    document.querySelectorAll(".asset-url").forEach(el => el.addEventListener("input", updateAssetField));

    document.querySelectorAll(".btn-del-asset").forEach(el => {
        el.addEventListener("click", (e) => {
            const index = parseInt(e.target.getAttribute("data-index"));
            appState.assets.splice(index, 1);
            renderAssetsTableInput();
            renderPreview();
            autoSaveDraft();
        });
    });
}

function updateAssetField(e) {
    const index = parseInt(e.target.getAttribute("data-index"));
    const val = e.target.value;

    if (e.target.classList.contains("asset-name")) appState.assets[index].name = val;
    if (e.target.classList.contains("asset-type")) appState.assets[index].type = val;
    if (e.target.classList.contains("asset-url")) appState.assets[index].url = val;

    renderPreview();
    autoSaveDraft();
}

// --- Video/Vimeo URL parser to return Embed urls ---
function parseVideoEmbedUrl(url) {
    if (!url) return null;
    
    // Youtube matching
    const ytReg = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const ytMatch = url.match(ytReg);
    if (ytMatch && ytMatch[2].length === 11) {
        return `https://www.youtube.com/embed/${ytMatch[2]}`;
    }

    // Vimeo matching
    const vimeoReg = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/;
    const vimeoMatch = url.match(vimeoReg);
    if (vimeoMatch && vimeoMatch[3]) {
        return `https://player.vimeo.com/video/${vimeoMatch[3]}`;
    }

    return null;
}

// --- Live Preview rendering ---
function renderPreview() {
    log.info("Updating live document preview...");

    // Cover Page
    setPreviewText("pv-title", appState.campaignTitle || "عنوان مقترح الحملة الإعلامية");
    setPreviewText("pv-target-age", appState.targetAge || "--");
    setPreviewText("pv-duration", appState.campaignDuration || "--");
    setPreviewText("pv-delivery-date", appState.deliveryDate || "--");
    setPreviewText("pv-publish-date", appState.publishDate || "--");

    // Group members list
    const membersList = document.getElementById("pv-members");
    if (membersList) {
        membersList.innerHTML = "";
        const members = appState.teamMembers ? appState.teamMembers.split("\n") : ["اسم الطالب الأول", "اسم الطالب الثاني"];
        members.forEach(member => {
            if (member.trim()) {
                const li = document.createElement("li");
                li.textContent = member.trim();
                membersList.appendChild(li);
            }
        });
    }

    // Step 2: Strategy
    setPreviewText("pv-objective-brief", appState.campaignObjectiveBrief || "الرجاء صياغة هدف الحملة هنا...");
    setPreviewText("pv-q-students-message", appState.qStudentsMessage || "--");
    setPreviewText("pv-q-campaign-means", appState.qCampaignMeans || "--");
    setPreviewText("pv-q-marketing-way", appState.qMarketingWay || "--");
    setPreviewText("pv-q-ad-arrival", appState.qAdArrival || "--");
    setPreviewText("pv-q-academy-benefits", appState.qAcademyBenefits || "--");
    setPreviewText("pv-platform-algorithms", appState.platformAlgorithms || "--");

    // Core meanings list
    const meaningsList = document.getElementById("pv-core-meanings");
    if (meaningsList) {
        meaningsList.innerHTML = "";
        const meanings = appState.coreMeanings ? appState.coreMeanings.split("\n") : ["المعنى الجوهري الأول لم يحدد بعد."];
        meanings.forEach(m => {
            if (m.trim()) {
                const li = document.createElement("li");
                li.textContent = m.trim();
                meaningsList.appendChild(li);
            }
        });
    }

    // Step 3: Schedules printing table
    const pvScheduleTable = document.querySelector("#pv-page-publishing-plan tbody");
    if (pvScheduleTable) {
        pvScheduleTable.innerHTML = "";
        const activeSchedules = appState.schedules.filter(s => s.day || s.text);
        if (activeSchedules.length === 0) {
            pvScheduleTable.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #94a3b8;">لا توجد خطة يومية مدخلة.</td></tr>`;
        } else {
            activeSchedules.forEach(s => {
                const tr = document.createElement("tr");
                
                // Construct preview cell content for images/videos in tables
                let imgCell = "--";
                if (s.imageUrl) {
                    imgCell = `<a href="${s.imageUrl}" target="_blank" style="font-size: 0.8rem; word-break: break-all; color: var(--accent);">[معاينة الصورة]</a>`;
                }

                let vidCell = "--";
                if (s.videoUrl) {
                    vidCell = `<a href="${s.videoUrl}" target="_blank" style="font-size: 0.8rem; word-break: break-all; color: var(--accent);">[رابط المقطع]</a>`;
                }

                tr.innerHTML = `
                    <td><strong>${escapeHtml(s.day || "--")}</strong></td>
                    <td><div style="white-space: pre-wrap;">${escapeHtml(s.text || "--")}</div></td>
                    <td>${imgCell}</td>
                    <td>${vidCell}</td>
                `;
                pvScheduleTable.appendChild(tr);
            });
        }
    }

    // Step 4: Team roles
    setPreviewText("pv-cult-text-prep", appState.cultTextPrep || "--");
    setPreviewText("pv-cult-hashtag", appState.cultHashtag || "--");
    setPreviewText("pv-cult-design-copy", appState.cultDesignCopy || "--");
    setPreviewText("pv-cult-video-script", appState.cultVideoScript || "--");
    setPreviewText("pv-cult-description-owner", appState.cultDescriptionOwner || "--");
    setPreviewText("pv-cult-video-shooters", appState.cultVideoShooters || "--");
    
    setPreviewText("pv-media-design-posts", appState.mediaDesignPosts || "--");
    setPreviewText("pv-media-video-editor", appState.mediaVideoEditor || "--");
    setPreviewText("pv-media-motivation-design", appState.mediaMotivationDesign || "--");
    setPreviewText("pv-collab-mechanism", appState.collabMechanism || "--");

    // Step 5: Visual Catalog & Media Embed Gallery
    const galleryContainer = document.getElementById("pv-media-gallery");
    if (galleryContainer) {
        galleryContainer.innerHTML = "";
        
        // Merge assets from assets list and schedules
        const allMedia = [];
        
        // Add assets catalog
        appState.assets.forEach(a => {
            if (a.url) {
                allMedia.push({ name: a.name || "عنصر غير معنون", type: a.type, url: a.url });
            }
        });

        // Add media elements inside schedule calendar
        appState.schedules.forEach((s, idx) => {
            if (s.imageUrl) {
                allMedia.push({ name: `تصميم: ${s.day}`, type: "صورة", url: s.imageUrl });
            }
            if (s.videoUrl) {
                allMedia.push({ name: `فيديو: ${s.day}`, type: "فيديو", url: s.videoUrl });
            }
        });

        if (allMedia.length === 0) {
            galleryContainer.innerHTML = `<div style="grid-column: span 2; text-align: center; color: #94a3b8; padding: 30px; border: 1px dashed #cbd5e1; border-radius: 8px;">أدخل روابط للصور والفيديوهات في الجداول والخطوات لتظهر هنا معاينة حية تفاعلية لتجهيزات الحملة.</div>`;
        } else {
            allMedia.forEach(m => {
                const card = document.createElement("div");
                card.className = "media-card";
                
                let bodyContent = "";
                if (m.type === "صورة") {
                    bodyContent = `<img src="${m.url}" class="image-preview-fit" alt="${m.name}" onerror="this.onerror=null; this.parentNode.innerHTML='<div class=\"no-media-preview\">فشل تحميل معاينة الصورة</div>';">`;
                } else if (m.type === "فيديو") {
                    const embedUrl = parseVideoEmbedUrl(m.url);
                    if (embedUrl) {
                        bodyContent = `
                            <div class="video-responsive">
                                <iframe src="${embedUrl}" allowfullscreen></iframe>
                            </div>
                        `;
                    } else {
                        bodyContent = `<div class="no-media-preview"><a href="${m.url}" target="_blank" style="color: var(--accent);">[مشاهدة الفيديو الخارجي]</a><br>رابط غير مدعوم للتشغيل المدمج المباشر.</div>`;
                    }
                } else {
                    bodyContent = `<div class="no-media-preview">ملف أو مستند خارجي:<br><a href="${m.url}" target="_blank" style="color: var(--accent); word-break: break-all;">${m.url}</a></div>`;
                }

                card.innerHTML = `
                    <div class="media-card-title">${escapeHtml(m.name)}</div>
                    <div class="media-card-body">${bodyContent}</div>
                `;
                galleryContainer.appendChild(card);
            });
        }
    }

    // Step 6: Wrap up
    setPreviewText("pv-cult-final-review", appState.cultFinalReview || "--");
    setPreviewText("pv-list-media-team", appState.listMediaTeam || "--");
    setPreviewText("pv-list-cult-team", appState.listCultTeam || "--");
    setPreviewText("pv-campaign-conclusion", appState.campaignConclusion || "الرجاء كتابة الخاتمة لتظهر هنا بالتنسيق المطبوع.");
}

function setPreviewText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

// --- Import/Export Handlers ---
function exportDraftJSON() {
    try {
        const jsonString = JSON.stringify(appState, null, 4);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement("a");
        a.href = url;
        a.download = `مسودة_حملة_${appState.campaignTitle || "غير_معنون"}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        log.info("Project draft exported successfully as JSON.");
    } catch (e) {
        log.error("Failed to export JSON draft", e);
        alert("حدث خطأ أثناء تصدير الملف، يرجى المحاولة لاحقاً.");
    }
}

function importDraftJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const data = JSON.parse(evt.target.result);
            if (data && typeof data === "object") {
                appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), data);
                syncStateToInputs();
                renderPreview();
                autoSaveDraft();
                alert("تم استيراد خطة الحملة الإعلامية بنجاح!");
            } else {
                alert("بنية الملف غير صالحة.");
            }
        } catch (err) {
            log.error("Error reading JSON file", err);
            alert("فشل قراءة الملف. يرجى التأكد من اختيار ملف JSON صحيح.");
        }
    };
    reader.readAsText(file);
}

function exportMarkdown() {
    try {
        let md = `# بسم الله الرحمن الرحيم\n\n`;
        md += `# وثيقة خطة وتجهيزات الحملة الإعلامية: ${appState.campaignTitle || "بدون عنوان"}\n\n`;
        
        md += `## 1. البيانات الأساسية للحملة\n\n`;
        md += `* **الهدف الرئيسي:** ${appState.campaignObjectiveBrief || "بلا وصف"}\n`;
        md += `* **الفئة العمرية المستهدفة:** ${appState.targetAge || "غير محدد"}\n`;
        md += `* **المدة المقررة:** ${appState.campaignDuration || "غير محدد"}\n`;
        md += `* **الأعضاء المكلفين:**\n${appState.teamMembers.split("\n").map(m => `  - ${m}`).join("\n")}\n`;
        md += `* **تاريخ انطلاق النشر:** ${appState.publishDate || "غير محدد"}\n\n`;

        md += `## 2. التخطيط والتحليل الاستراتيجي (المرحلة الأولى)\n\n`;
        md += `### الإجابة على الأسئلة المحورية:\n`;
        md += `1. **رسالة الإقناع للطلاب:** ${appState.qStudentsMessage || "بلا تفاصيل"}\n`;
        md += `2. **الوسائل الإعلامية المعتمدة:** ${appState.qCampaignMeans || "بلا تفاصيل"}\n`;
        md += `3. **آلية تسويق المشروع:** ${appState.qMarketingWay || "بلا تفاصيل"}\n`;
        md += `4. **قنوات وصول الإعلان والتجربة السابقة:** ${appState.qAdArrival || "بلا تفاصيل"}\n`;
        md += `5. **القيمة الحقيقية المكتسبة من الأكاديمية:** ${appState.qAcademyBenefits || "بلا تفاصيل"}\n\n`;
        md += `### الرسائل والمعاني الأساسية المستخرجة:\n\n`;
        md += `${appState.coreMeanings.split("\n").map(m => `* ${m}`).join("\n")}\n\n`;
        md += `* **متطلبات النشر وخوارزميات المنصات:** ${appState.platformAlgorithms || "بلا تفاصيل"}\n\n`;

        md += `## 3. خطة النشر والجدول اليومي\n\n`;
        md += `| اليوم / الهدف | المحتوى المكتوب والنصوص | رابط الصورة | رابط الفيديو |\n`;
        md += `|---|---|---|---|\n`;
        appState.schedules.forEach(s => {
            md += `| ${s.day || "--"} | ${s.text || "--"} | ${s.imageUrl || "--"} | ${s.videoUrl || "--"} |\n`;
        });
        md += `\n\n`;

        md += `## 4. مرحلة الإنتاج وتوزيع الأدوار (المرحلة الثانية)\n\n`;
        md += `### الفريق الثقافي (صياغة المحتوى والنصوص):\n`;
        md += `* **إعداد نصوص السوشيال ميديا:** ${appState.cultTextPrep || "غير محدد"}\n`;
        md += `* **متابعة الهاشتاق (#علمتني_الأكاديمية):** ${appState.cultHashtag || "غير محدد"}\n`;
        md += `* **صياغة نصوص التصاميم:** ${appState.cultDesignCopy || "غير محدد"}\n`;
        md += `* **سكريبت وحوار الفيديو:** ${appState.cultVideoScript || "غير محدد"}\n`;
        md += `* **الوصف والشروح:** ${appState.cultDescriptionOwner || "غير محدد"}\n`;
        md += `* **تصوير المقاطع:** ${appState.cultVideoShooters || "غير محدد"}\n\n`;
        md += `### الفريق الإعلامي (التصميم والمونتاج):\n`;
        md += `* **التصاميم والمنشورات:** ${appState.mediaDesignPosts || "غير محدد"}\n`;
        md += `* **المونتاج للفيديوهات:** ${appState.mediaVideoEditor || "غير محدد"}\n`;
        md += `* **تصاميم الرسائل التحفيزية:** ${appState.mediaMotivationDesign || "غير محدد"}\n`;
        md += `* **آلية التنسيق والمرونة:** ${appState.collabMechanism || "غير محدد"}\n\n`;

        md += `## 5. مرحلة إتمام النقص والنشر (المرحلة الثالثة)\n\n`;
        md += `* **إتمام النقص وتعديل الخارطة:** ${appState.cultFinalReview || "بلا تفاصيل"}\n\n`;
        md += `### تقسيم المجموعات النهائي:\n`;
        md += `#### الفريق الإعلامي:\n${appState.listMediaTeam.split("\n").map(m => `* ${m}`).join("\n")}\n`;
        md += `#### الفريق الثقافي:\n${appState.listCultTeam.split("\n").map(m => `* ${m}`).join("\n")}\n\n`;

        md += `## 6. الخاتمة والتوصيات\n\n`;
        md += `${appState.campaignConclusion || "خاتمة التقرير."}\n`;

        const blob = new Blob([md], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `تقرير_الحملة_الإعلامية_${appState.campaignTitle || "غير_معنون"}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        log.info("Markdown report exported successfully.");
    } catch (e) {
        log.error("Failed to export Markdown document", e);
    }
}

// --- Local Storage caching ---
function autoSaveDraft() {
    try {
        localStorage.setItem("sada_draft_state", JSON.stringify(appState));
        const statusEl = document.getElementById("preview-status");
        if (statusEl) {
            statusEl.textContent = "✓ تم الحفظ تلقائياً " + new Date().toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit', second:'2-digit'});
            statusEl.style.color = "#10b981";
        }
    } catch (e) {
        log.error("Failed autoSave to LocalStorage", e);
    }
}

function loadSavedDraft() {
    try {
        const saved = localStorage.getItem("sada_draft_state");
        if (saved) {
            appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(saved));
            syncStateToInputs();
            log.info("Restored Sada draft successfully.");
        } else {
            syncStateToInputs();
        }
    } catch (e) {
        log.error("Autosave draft load failed", e);
    }
}

// --- Dynamic Demo Data Filler ---
function loadDemoData() {
    if (!confirm("هل أنت متأكد من رغبتك في تحميل البيانات التجريبية للحملة الإعلامية؟ سيؤدي ذلك إلى استبدال البيانات الحالية.")) {
        return;
    }

    appState = {
        // Step 1: Cover Page
        campaignTitle: "الحملة الإعلامية الكبرى 'عُلِّمتُ رُشْداً' للتعريف والتسجيل في أكاديمية نُخبة الحفاظ",
        campaignObjectiveBrief: "تهدف هذه الحملة إلى جذب وتحفيز الطلاب والشباب في الفئة العمرية المستهدفة للاشتراك في برامج أكاديمية نخبة الحفاظ، عبر إبراز الأثر التربوي، وبناء الصحبة الصالحة، ونشر نماذج وتجهيزات علمية حقيقية لأعمال الأكاديمية.",
        targetAge: "من 12 - 20 سنة من الطلاب والشباب، وبشكل متوازٍ أولياء الأمور (الآباء والأمهات)",
        campaignDuration: "5 أيام متتالية ومكثفة",
        teamMembers: "عبد الله بن أحمد بن خالد\nمحمد بن عبد الرحمن بن علي\nسليمان بن خالد بن محمد\nعبد الرحمن بن باسم بن سامي",
        deliveryDate: "15 ذو الحجة 1447 هـ",
        publishDate: "01 محرم 1448 هـ",

        // Step 2: Strategy (Phase 1)
        qStudentsMessage: "أكاديمية نخبة الحفاظ ليست مجرد مكان للتسميع، بل هي مجتمع تربوي تقني متكامل يبنيك مهارياً، ويسلحك بالقرآن في بيئة تنافسية وتشاركية ممتعة تضمن لك التفوق الدراسي والبركة في الوقت.",
        qCampaignMeans: "مقاطع ريلز قصيرة (Reels/Shorts)، تصاميم انفوجرافيك جذابة لمعالجة الوقت، تغريدات تحفيزية على تويتر، وسلسلة رسائل مباشرة للأولياء عبر قنوات التيليجرام والواتساب.",
        qMarketingWay: "الاعتماد على التسويق بالقصص والشهادات الواقعية (Storytelling & Testimonials) لطلاب حقيقيين يعرضون رحلتهم وتغيرهم التربوي والأكاديمي، ونشر عينات وتجهيزات جاهزة للأعمال.",
        qAdArrival: "وصلنا الإعلان لأول مرة عن طريق توصية مباشرة من إمام المسجد، ومقاطع ريلز قصيرة على انستجرام تعرض إنجاز الطلاب في حفظ وتجويد القرآن في بيئة تقنية حديثة.",
        qAcademyBenefits: "1. بركة الوقت وحسن تنظيمه بين الدراسة والقرآن.\n2. تكوين صحبة صالحة تتنافس في الخير.\n3. التوجيه الفردي والتربوي من معلمين قدوات.\n4. تعلم المهارات التقنية وأساليب الإدارة والمتابعة الحديثة.",
        coreMeanings: "المعنى الأول: بركة الوقت وتنظيمه (علاقة القرآن بالتفوق الدراسي).\nالمعنى الثاني: الصحبة الصالحة (حاجتنا لبيئة تحمي الشاب من الفتن).\nالمعنى الثالث: الارتقاء بالأخلاق والقدوة (الأثر التربوي على الأسرة والأبناء).\nالمعنى الرابع: الإتقان والتنافس الرقمي (الجمع بين الأصالة والتقنية).",
        platformAlgorithms: "تتطلب منصة تيك توك ريلز انستجرام مقاطع سريعة تقل عن 60 ثانية بجودة HD ونسبة طولية 9:16 مع إرفاق هاشتاق موحد في أول ساعة، بينما يفضل تويتر التغريدات المقسمة كثريد (Thread) مصحوب بصور كرتونية أو إنفوجرافيك.",

        // Step 3: Schedule (Daily Planner)
        schedules: [
            { day: "اليوم الأول (الصحبة)", text: "نشر التغريدة التحفيزية الافتتاحية مع صورة الشعار، تليها صفحات تصميمية جذابة عن أهمية الأصدقاء والبيئة المحيطة، وتنهى بتشويق للمقطع الصوتي للغد.", imageUrl: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800", videoUrl: "", teaser: "ترقبوا غداً فيديو شهادة حية لأحد الطلاب!" },
            { day: "اليوم الثاني (الشهادات)", text: "نشر مقطع ريلز يعرض تجربة الطالب 'عبد الله' والتحول الكبير في سلوكه وحفظه منذ انضمامه للأكاديمية، مع كتابة نص مفسر تفصيلي للأولياء.", imageUrl: "", videoUrl: "", teaser: "غداً ننشر إنفوجرافيك تنظيم الوقت..." },
            { day: "اليوم الثالث (تنظيم الوقت)", text: "نشر مجموعة تصاميم توضح كيف يستطيع الطالب التوفيق التام بين اختبارات المدرسة والحلقات، مدعمة بإحصائيات وأرقام واقعية ونشر التحفيز لليوم التالي.", imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800", videoUrl: "", teaser: "غداً الفيديو الرئيسي: جولة داخل الأكاديمية!" },
            { day: "اليوم الرابع (جولة تفاعلية)", text: "نشر الفيديو الرئيسي التعريفي الذي يوضح شاشات المنصة وتفاعل المعلمين، مع تشويق الطلاب الجدد بكيفية التسجيل والقبول السهل.", imageUrl: "", videoUrl: "", teaser: "غداً انطلاق بث الإجابة على استفساراتكم..." },
            { day: "اليوم الخامس (الختام والتسجيل)", text: "إطلاق رابط التسجيل الفوري للحملة، ونشر منشورات التذكير بالفرصة الأخيرة المتاحة للالتحاق ببرامج الأكاديمية المباركة.", imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800", videoUrl: "", teaser: "انتهت فترة التسجيل للحملة، شكراً لكم!" }
        ],

        // Step 4: Team & Production Roles (Phase 2)
        cultTextPrep: "عبد الله بن أحمد (كتابة المنشورات اليومية وتهيئة رسائل تيليجرام للأولياء)",
        cultHashtag: "سليمان بن خالد (إطلاق ومتابعة تفاعل هاشتاق #علمتني_الأكاديمية وتحليل التغريدات)",
        cultDesignCopy: "محمد بن عبد الرحمن (صياغة وتعديل الكلمات المكتوبة على الصور المصممة)",
        cultVideoScript: "عبد الرحمن بن باسم (كتابة السيناريو وحوار الطالب والمشاهد التشويقية للفيديو)",
        cultDescriptionOwner: "عبد الرحمن بن باسم وسامي يحيى (تجهيز الأوصاف والنصوص المرفقة بالفيديو)",
        cultVideoShooters: "سليمان بن خالد وسامي يحيى (التقاط الفيديوهات وتصوير المقاطع الميدانية)",
        mediaDesignPosts: "محمد بن عبد الرحمن (المسؤول الأول عن التصاميم وتناسق الخطوط)",
        mediaVideoEditor: "سليمان بن خالد (المسؤول عن مونتاج الريلز والفيديو الرئيسي وإضافة المؤثرات)",
        mediaMotivationDesign: "عبد الله بن أحمد (تصميم وتجهيز رسائل التذكير اليومية المصممة)",
        collabMechanism: "عقد جلسة مراجعة سريعة (10 دقائق) يومياً في تمام الساعة 5 مساءً لتنسيق توافق النص مع تصميم الصورة أو المقطع وتعديله بمرونة كاملة قبل النشر المجدول.",

        // Step 5: Media Catalog (Images & Videos)
        assets: [
            { name: "بنر الحملة الرئيسي والافتتاحي", type: "صورة", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" },
            { name: "الفيديو التعريفي الرئيسي بالأكاديمية", type: "فيديو", url: "" },
            { name: "ملصق تفاعلي لمكافآت الطلاب", type: "صورة", url: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800" }
        ],

        // Step 6: Completeness & Wrapping Up (Phase 3)
        cultFinalReview: "يقوم الفريق الثقافي بمراجعة تعليقات الجمهور يومياً وتعديل صياغة منشورات الأيام اللاحقة للحملة بناءً على تفاعل الجمهور واستفسارات أولياء الأمور.",
        listMediaTeam: "محمد بن عبد الرحمن (مصمم الحملة الرئيسي)\nسليمان بن خالد (المونتير والمصور الميداني)",
        listCultTeam: "عبد الله بن أحمد (كاتب المنشورات والرسائل)\nعبد الرحمن بن باسم (كاتب السكريبت ومراجع النصوص)",
        campaignConclusion: "وفي الختام، يمثل هذا المقترح وخطة النشر المتكاملة خارطة طريق واضحة لبناء حملة إعلامية ناجحة وفعالة لأكاديمية نخبة الحفاظ، تعكس روح العمل الجماعي للفريق والتزامنا بتحقيق أقصى درجات الإتقان والتميز لخدمة رسالة التعليم والقرآن الكريم. نسأل الله التوفيق والقبول، والحمد لله رب العالمين."
    };

    syncStateToInputs();
    renderPreview();
    autoSaveDraft();
    
    currentStep = 1;
    updateWizardUI();
}

// Helpers
function kebabToCamel(str) {
    return str.replace(/-./g, x => x[1].toUpperCase());
}

function camelToKebab(str) {
    return str.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

function escapeHtml(text) {
    if (typeof text !== "string") return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
