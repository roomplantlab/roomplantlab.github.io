(function () {
  "use strict";

  // 발급받은 GA4 측정 ID로 교체
  const GA_ID = "G-2JCWLH6JVX";

  const CONSENT_KEY = "roomplantlab_analytics_consent";

  // 중복 실행 방지
  if (window.roomplantlabAnalyticsInitialized) {
    return;
  }

  window.roomplantlabAnalyticsInitialized = true;

  // 운영 도메인에서만 실행
  if (location.hostname !== "roomplantlab.github.io") {
    return;
  }

  function getConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (error) {
      console.warn("분석 동의 설정 저장 실패");
    }
  }

  function initializeGA4() {
    if (window.roomplantlabGA4Loaded) {
      return;
    }

    if (GA_ID === "G-XXXXXXXXXX") {
      return;
    }

    window.roomplantlabGA4Loaded = true;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("js", new Date());

    window.gtag("config", GA_ID, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const script = document.createElement("script");

    script.async = true;

    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      encodeURIComponent(GA_ID);

    document.head.appendChild(script);
    const page = document.body.dataset.page || "";
    if (/^plant-[a-z0-9-]+$/.test(page)) {
      window.rplTrack("plant_detail_view", { rpl_content: page });
    }
    if (page === "book") window.rplTrack("ebook_open", { rpl_content: "book" });
  }

  // 향후 맞춤 이벤트 공통 함수
  window.rplTrack = function (eventName, parameters = {}) {
    if (!window.roomplantlabGA4Loaded || typeof window.gtag !== "function") {
      return;
    }

    if (getConsent() === "rejected" || window["ga-disable-" + GA_ID]) return;
    try {
      window.gtag("event", eventName, parameters);
    } catch (_) {
      /* Keep interactions usable if analytics is blocked. */
    }
  };

  // Shared by the brand home and the service. Never send the destination URL.
  document.addEventListener(
    "click",
    function (event) {
      const link = event.target.closest?.("a[href]");
      if (!link) return;
      const host = link.hostname.toLowerCase();
      const page = document.body.dataset.page || "root";
      if (/(^|\.)instagram\.com$/.test(host)) {
        window.rplTrack("instagram_click", { rpl_content: page });
      } else if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) {
        window.rplTrack("youtube_click", { rpl_content: page });
      }
    },
    true
  );

  function showConsentBanner() {
    if (document.getElementById("rpl-consent")) {
      return;
    }

    const banner = document.createElement("section");

    banner.id = "rpl-consent";

    banner.setAttribute("aria-label", "방문 통계 수집 동의");

    banner.innerHTML = `
      <div style="
        max-width:1080px;
        margin:0 auto;
        padding:18px 20px;
        display:flex;
        flex-wrap:wrap;
        align-items:center;
        justify-content:space-between;
        gap:16px;
      ">

        <div style="flex:1;min-width:200px;">

          <strong style="
            display:block;
            margin-bottom:5px;
            font-size:15px;
            color:#191f28;
          ">
            더 나은 식물 관리 서비스를 만들고 있어요
          </strong>

          <p style="
            margin:0;
            font-size:13px;
            line-height:1.6;
            color:#4e5968;
          ">
            서비스 개선을 위해 Google Analytics를 통해
            쿠키와 방문 페이지, 이용 환경 등의 정보를
            수집합니다. 동의하지 않아도 이용할 수 있습니다.

            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              style="color:#1b64da;text-decoration:underline;"
            >
              자세히 보기
            </a>
          </p>

        </div>

        <div style="
          display:flex;
          gap:8px;
        ">

          <button
            type="button"
            id="rpl-reject"
            style="
              padding:12px 20px;
              border:0;
              border-radius:12px;
              background:#f2f4f6;
              color:#4e5968;
              font-size:14px;
              font-weight:600;
              cursor:pointer;
            "
          >
            거부
          </button>

          <button
            type="button"
            id="rpl-accept"
            style="
              padding:12px 20px;
              border:0;
              border-radius:12px;
              background:#3182f6;
              color:#ffffff;
              font-size:14px;
              font-weight:600;
              cursor:pointer;
            "
          >
            동의
          </button>

        </div>

      </div>
    `;

    Object.assign(banner.style, {
      position: "fixed",
      bottom: "0",
      left: "0",
      width: "100%",
      background: "#ffffff",
      borderTop: "1px solid #e5e8eb",
      boxShadow: "0 -4px 24px rgba(0,0,0,0.08)",
      zIndex: "99999",
      fontFamily: "inherit",
    });

    document.body.appendChild(banner);

    document
      .getElementById("rpl-accept")
      .addEventListener("click", function () {
        saveConsent("accepted");

        banner.remove();

        initializeGA4();
      });

    document
      .getElementById("rpl-reject")
      .addEventListener("click", function () {
        saveConsent("rejected");

        banner.remove();

        if (window.roomplantlabGA4Loaded) {
          window["ga-disable-" + GA_ID] = true;

          location.reload();
        }
      });
  }

  function addConsentSettings() {
    const footer = document.querySelector("footer");

    if (!footer) {
      return;
    }

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "방문 통계 수집 설정";

    button.style.cssText = `
      display:block;
      margin:12px auto;
      padding:8px;
      border:0;
      background:transparent;
      color:#6b7684;
      font-family:inherit;
      font-size:12px;
      text-decoration:underline;
      cursor:pointer;
    `;

    button.addEventListener("click", showConsentBanner);

    footer.appendChild(button);
  }

  function start() {
    addConsentSettings();

    const consent = getConsent();

    if (consent === "accepted") {
      initializeGA4();
    } else if (consent !== "rejected") {
      showConsentBanner();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
