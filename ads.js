/* Shows one paid ad (from ads.json) inside every <div data-ad-slot="..."></div>. */
(function () {
  "use strict";

  // Resolve paths from this script's location, so subpages and /repo-name/ sites work.
  var base = new URL(".", document.currentScript.src);

  // Dates in ads.json are read in Uganda time (YYYY-MM-DD).
  var today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" });

  var style = document.createElement("style");
  style.textContent =
    ".ad-box{max-width:728px;margin:24px auto;text-align:center;font-family:system-ui,sans-serif}" +
    ".ad-box small{display:block;font-size:11px;opacity:.65;margin-bottom:4px}" +
    ".ad-box img{max-width:100%;height:auto;border-radius:6px}" +
    ".ad-empty{display:block;padding:24px;border:2px dashed currentColor;border-radius:6px;color:inherit;opacity:.7;text-decoration:none}";
  document.head.appendChild(style);

  function safeUrl(value) {
    try {
      var url = new URL(value, base);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (e) {
      return null;
    }
  }

  function isLive(ad, slot) {
    return ad.slot === slot &&
      ad.start <= today && today <= ad.end &&
      ad.image && ad.link && safeUrl(ad.image) && safeUrl(ad.link);
  }

  function render(el, ads) {
    var slot = el.getAttribute("data-ad-slot");
    var live = ads.filter(function (ad) { return isLive(ad, slot); });
    var box = document.createElement("div");
    box.className = "ad-box";
    var link = document.createElement("a");

    if (live.length) {
      // Several advertisers can share a slot; one is picked per page load.
      var ad = live[Math.floor(Math.random() * live.length)];
      var label = document.createElement("small");
      label.textContent = "Sponsored";
      var img = document.createElement("img");
      img.src = safeUrl(ad.image);
      img.alt = ad.alt || ad.advertiser || "Advertisement";
      link.href = safeUrl(ad.link);
      link.target = "_blank";
      link.rel = "sponsored noopener noreferrer";
      link.appendChild(img);
      box.appendChild(label);
    } else {
      link.className = "ad-empty";
      link.href = new URL("advertise.html?slot=" + encodeURIComponent(slot), base).href;
      link.textContent = "Advertise here";
    }

    box.appendChild(link);
    el.replaceChildren(box);
  }

  fetch(new URL("ads.json", base), { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("ads.json returned " + res.status);
      return res.json();
    })
    .catch(function (err) {
      console.warn("Ads not loaded:", err.message);
      return [];
    })
    .then(function (ads) {
      document.querySelectorAll("[data-ad-slot]").forEach(function (el) {
        render(el, Array.isArray(ads) ? ads : []);
      });
    });
})();
