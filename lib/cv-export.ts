import {
  CV_ACCENT_HEX,
  CvResolvedData,
  resolveCvFooterLinks,
  resolveCvPhotoUrl,
} from "./cv-config";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getBaseSiteUrl(data: CvResolvedData): string {
  const raw = data.config.website || data.websiteFallback;
  return raw.replace(/\/+$/, "");
}

/**
 * Génère le HTML inline (compatible Gmail, Outlook, Thunderbird, Proton Mail)
 * de la signature / footer de mail reprenant le style de l'en-tête du CV
 * (fond sombre quadrillé, prénom/nom en dégradé, badge et photo du CV).
 */
export function generateSignatureHtml(data: CvResolvedData): string {
  const { config, accentColor, heroImageUrl, socials } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const baseUrl = getBaseSiteUrl(data);
  const rawPhotoUrl = resolveCvPhotoUrl(config, heroImageUrl);
  const avatarSrc = rawPhotoUrl
    ? rawPhotoUrl.startsWith("http")
      ? rawPhotoUrl
      : `${baseUrl}${rawPhotoUrl}`
    : "";
  const contactParts: string[] = [];

  if (config.email) {
    contactParts.push(
      `<a href="mailto:${escapeHtml(config.email)}" style="color:#e4e4e7;text-decoration:none;">${escapeHtml(config.email)}</a>`
    );
  }
  if (config.phone) {
    contactParts.push(
      `<span style="color:#d4d4d8;">${escapeHtml(config.phone)}</span>`
    );
  }
  if (config.location) {
    contactParts.push(
      `<span style="color:#a1a1aa;">${escapeHtml(config.location)}</span>`
    );
  }

  const socialLinks = config.signatureShowSocials
    ? socials
        .slice(0, 5)
        .map(
          (s) =>
            `<a href="${escapeHtml(s.url)}" style="background:linear-gradient(90deg,${palette.primary},${palette.gradEnd});-webkit-background-clip:text;-webkit-text-fill-color:transparent;color:${palette.primary};text-decoration:none;font-weight:600;margin-right:12px;">${escapeHtml(s.label)}</a>`
        )
        .join("")
    : "";

  const availabilityHtml =
    config.signatureShowAvailability && config.availability
      ? `<div style="margin-bottom:10px;"><span style="display:inline-block;background:${palette.primary}29;color:#ffffff;border:1px solid ${palette.primary}80;border-radius:999px;padding:3px 11px;font-size:10px;font-weight:600;white-space:nowrap;">${escapeHtml(config.availability)}</span></div>`
      : "";

  const ctaHtml =
    config.signatureCtaLabel && config.signatureCtaUrl
      ? `<a href="${escapeHtml(config.signatureCtaUrl)}" style="display:inline-block;background:linear-gradient(90deg,${palette.primary},${palette.gradEnd});color:#ffffff;text-decoration:none;padding:7px 14px;border-radius:8px;font-size:11px;font-weight:700;white-space:nowrap;">${escapeHtml(config.signatureCtaLabel)} →</a>`
      : "";

  const rightCell =
    availabilityHtml || ctaHtml
      ? `<td style="vertical-align:middle;text-align:right;padding-left:20px;white-space:nowrap;">
            ${availabilityHtml}
            ${ctaHtml}
          </td>`
      : "";

  const photoCell =
    config.showHeroImage && avatarSrc
      ? `<td style="vertical-align:middle;padding-right:18px;width:80px;">
        <img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(config.fullName)}" width="80" height="80" style="display:block;width:80px;height:80px;border-radius:16px;border:2px solid ${palette.primary}99;background:#18181b;object-fit:cover;" />
      </td>`
      : "";

  const greetingHtml = config.signatureGreeting
    ? `<div style="font-size:13px;color:#52525b;margin-bottom:10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">${escapeHtml(config.signatureGreeting)}</div>`
    : "";

  return `${greetingHtml}<table cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:720px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;border-collapse:collapse;background-color:#09090b;background-image:linear-gradient(to right,rgba(255,255,255,0.08) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,0.08) 1px,transparent 1px);background-size:24px 24px;border-radius:16px;border:1px solid #27272a;overflow:hidden;">
  <tr>
    <td style="padding:18px 24px;">
      <table cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
        <tr>
          ${photoCell}
          <td style="vertical-align:middle;">
            <div style="font-size:20px;font-weight:800;line-height:1.2;background:linear-gradient(90deg,${palette.primary},${palette.gradEnd});-webkit-background-clip:text;-webkit-text-fill-color:transparent;color:${palette.primary};">${escapeHtml(config.fullName)}</div>
            <div style="font-size:12.5px;font-weight:500;color:#f4f4f5;margin-top:2px;">${escapeHtml(config.headline)}</div>
            ${contactParts.length > 0 ? `<div style="font-size:11px;color:#a1a1aa;margin-top:7px;line-height:1.45;">${contactParts.join(" &nbsp;•&nbsp; ")}</div>` : ""}
            ${socialLinks ? `<div style="font-size:11px;margin-top:5px;">${socialLinks}</div>` : ""}
          </td>
          ${rightCell}
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

/**
 * Génère un document HTML autonome imprimable / exportable du CV.
 */
export function generateCvHtml(data: CvResolvedData): string {
  const { config, accentColor, experiences, educations, projects, skills } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const visibleProjects = config.autoIncludeProjects
    ? projects.slice(0, config.maxProjects)
    : [];
  const visibleSkills = config.autoIncludeSkills
    ? skills.slice(0, config.maxSkills)
    : [];
  const visibleExp = config.autoIncludeExperience ? experiences : [];
  const visibleEdu = config.autoIncludeEducation ? educations : [];

  const expHtml = visibleExp
    .map(
      (item) => `<div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <strong style="font-size:13px;color:#09090b;">${escapeHtml(item.title)}</strong>
          <span style="font-size:11px;color:${palette.text};font-weight:600;">${escapeHtml(item.period)}</span>
        </div>
        ${item.organization ? `<div style="font-size:11px;color:${palette.primary};font-weight:600;">${escapeHtml(item.organization)}</div>` : ""}
        ${item.description ? `<p style="font-size:11px;color:#3f3f46;margin:4px 0 0;line-height:1.45;">${escapeHtml(item.description)}</p>` : ""}
      </div>`
    )
    .join("");

  const eduHtml = visibleEdu
    .map(
      (item) => `<div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <strong style="font-size:13px;color:#09090b;">${escapeHtml(item.title)}</strong>
          <span style="font-size:11px;color:${palette.text};font-weight:600;">${escapeHtml(item.period)}</span>
        </div>
        ${item.organization ? `<div style="font-size:11px;color:${palette.primary};font-weight:600;">${escapeHtml(item.organization)}</div>` : ""}
        ${item.description ? `<p style="font-size:11px;color:#3f3f46;margin:3px 0 0;line-height:1.4;">${escapeHtml(item.description)}</p>` : ""}
      </div>`
    )
    .join("");

  const projHtml = visibleProjects
    .map(
      (p) => `<div style="margin-bottom:11px;padding:10px 12px;border:1px solid #e4e4e7;border-radius:10px;">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <strong style="font-size:12px;color:#09090b;">${escapeHtml(p.title)}</strong>
          <span style="font-size:10px;color:#71717a;">${escapeHtml(p.period)}</span>
        </div>
        ${p.summary ? `<p style="font-size:11px;color:#3f3f46;margin:4px 0 0;line-height:1.4;">${escapeHtml(p.summary)}</p>` : ""}
        ${p.technologies.length > 0 ? `<div style="margin-top:6px;font-size:10px;color:${palette.text};font-weight:600;">${p.technologies.map(escapeHtml).join(" · ")}</div>` : ""}
      </div>`
    )
    .join("");

  const skillsHtml = visibleSkills
    .map(
      (s) =>
        `<span style="display:inline-block;margin:0 5px 5px 0;padding:3px 8px;border-radius:6px;background:${palette.soft};color:${palette.text};font-size:10px;font-weight:600;">${escapeHtml(s.name)}</span>`
    )
    .join("");

  const otherExpHtml = config.showOtherExperiences
    ? config.otherExperiences
        .filter((it) => it.visible && (it.title || it.organization || it.description))
        .map(
          (item) => `<div style="margin-bottom:8px;padding:7px 10px;border:1px solid #e4e4e7;border-radius:8px;background:#fafafa;">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <div><strong style="font-size:11px;color:#09090b;">${escapeHtml(item.title)}</strong>${item.organization ? `<span style="font-size:10px;color:${palette.primary};font-weight:600;"> · ${escapeHtml(item.organization)}</span>` : ""}</div>
              <span style="font-size:9.5px;color:${palette.text};font-weight:600;white-space:nowrap;">${escapeHtml(item.period)}</span>
            </div>
            ${item.description ? `<p style="font-size:10px;color:#3f3f46;margin:3px 0 0;line-height:1.35;">${escapeHtml(item.description)}</p>` : ""}
            ${item.skills ? `<p style="font-size:9.5px;color:#52525b;margin:2px 0 0;"><strong>Acquis :</strong> ${escapeHtml(item.skills)}</p>` : ""}
          </div>`
        )
        .join("")
    : "";

  const langsHtml = config.languages
    .map(
      (l) =>
        `<div style="font-size:11px;margin-bottom:4px;"><strong>${escapeHtml(l.name)}</strong>${l.level ? ` — <span style="color:#52525b;">${escapeHtml(l.level)}</span>` : ""}</div>`
    )
    .join("");

  const { linkedinUrl, githubUrl } = resolveCvFooterLinks(config, data.socials);
  const siteUrl = config.website?.trim() || data.websiteFallback || "";
  const formatFooterUrl = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
  const footerLinksHtml = [
    siteUrl
      ? `<a href="${escapeHtml(siteUrl)}" style="color:${palette.primary};font-weight:600;text-decoration:none;margin-right:16px;">${escapeHtml(formatFooterUrl(siteUrl))}</a>`
      : "",
    linkedinUrl
      ? `<a href="${escapeHtml(linkedinUrl)}" style="color:${palette.primary};font-weight:600;text-decoration:none;margin-right:16px;">${escapeHtml(formatFooterUrl(linkedinUrl))}</a>`
      : "",
    githubUrl
      ? `<a href="${escapeHtml(githubUrl)}" style="color:${palette.primary};font-weight:600;text-decoration:none;">${escapeHtml(formatFooterUrl(githubUrl))}</a>`
      : "",
  ]
    .filter(Boolean)
    .join("");
  const footerHtml =
    config.showFooterLinks && (config.footerText || footerLinksHtml)
      ? `<footer style="border-top:1px solid #e4e4e7;background:#fafafa;padding:12px 32px;font-size:10px;color:#71717a;">${config.footerText ? `<div style="margin-bottom:5px;">${escapeHtml(config.footerText)}</div>` : ""}<div>${footerLinksHtml}</div></footer>`
      : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>CV — ${escapeHtml(config.fullName)}</title>
</head>
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#18181b;">
  <main style="max-width:794px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.08);">
    <header style="background:${palette.primary};color:#ffffff;padding:28px 32px;">
      <h1 style="margin:0;font-size:26px;font-weight:800;">${escapeHtml(config.fullName)}</h1>
      <p style="margin:4px 0 0;font-size:14px;opacity:0.92;">${escapeHtml(config.headline)}</p>
      <div style="margin-top:12px;font-size:11px;opacity:0.9;">
        ${[config.email, config.phone, config.location, config.website].filter(Boolean).map(escapeHtml).join("  •  ")}
      </div>
    </header>
    <div style="padding:28px 32px;">
      ${config.summary ? `<p style="font-size:12px;line-height:1.55;color:#3f3f46;margin:0 0 20px;">${escapeHtml(config.summary)}</p>` : ""}
      ${eduHtml ? `<h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:2px solid ${palette.soft};padding-bottom:4px;margin:0 0 12px;">Formations</h2>${eduHtml}` : ""}
      ${expHtml ? `<h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:2px solid ${palette.soft};padding-bottom:4px;margin:18px 0 12px;">Expériences professionnelles</h2>${expHtml}` : ""}
      ${projHtml ? `<h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:2px solid ${palette.soft};padding-bottom:4px;margin:18px 0 12px;">Projets sélectionnés</h2>${projHtml}` : ""}
      ${otherExpHtml ? `<h2 style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:1px solid ${palette.soft};padding-bottom:3px;margin:14px 0 8px;">Autres expériences</h2>${otherExpHtml}` : ""}
      ${skillsHtml ? `<h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:2px solid ${palette.soft};padding-bottom:4px;margin:18px 0 10px;">Compétences</h2><div>${skillsHtml}</div>` : ""}
      ${langsHtml ? `<h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:${palette.primary};border-bottom:2px solid ${palette.soft};padding-bottom:4px;margin:18px 0 8px;">Langues</h2>${langsHtml}` : ""}
    </div>
    ${footerHtml}
  </main>
</body>
</html>`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let line = "";
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
      lineCount++;
      line = words[i];
      if (lineCount >= maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(" ");
        let trimmed = rest;
        while (
          ctx.measureText(`${trimmed}...`).width > maxWidth &&
          trimmed.length > 0
        ) {
          trimmed = trimmed.slice(0, -1);
        }
        ctx.fillText(
          trimmed.length < rest.length ? `${trimmed}...` : rest,
          x,
          currentY
        );
        return currentY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Exporte le CV en image PNG haute résolution (A4 2x : 1588×2246)
 * via Canvas natif (aucune dépendance externe, compatible Tailwind v4).
 * Reprend l'en-tête quadrillé sombre, le nom en dégradé et la photo de l'accueil.
 */
export async function downloadCvPng(data: CvResolvedData) {
  const {
    config,
    accentColor,
    heroImageUrl,
    experiences,
    educations,
    projects,
    skills,
  } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const isDarkGrid = config.headerStyle !== "accent";

  const width = 794;
  const height = 1123;
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Bandeau d'en-tête (quadrillage sombre comme le Hero ou couleur thème)
  const headerH = 148;
  ctx.fillStyle = isDarkGrid ? "#09090b" : palette.primary;
  ctx.fillRect(0, 0, width, headerH);

  if (isDarkGrid) {
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < width; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, headerH);
      ctx.stroke();
    }
    for (let gy = 0; gy < headerH; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
  }

  let textStartX = 40;
  const photoUrl = resolveCvPhotoUrl(config, heroImageUrl);
  if (config.showHeroImage && photoUrl) {
    const heroImg = await loadImageElement(photoUrl);
    if (heroImg) {
      const size = 86;
      const ix = 40;
      const iy = 31;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ix, iy, size, size, 16);
      ctx.clip();
      const ratio = Math.max(size / heroImg.width, size / heroImg.height);
      const dw = heroImg.width * ratio;
      const dh = heroImg.height * ratio;
      ctx.drawImage(heroImg, ix + (size - dw) / 2, iy + (size - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = isDarkGrid
        ? palette.primary
        : "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ix, iy, size, size, 16);
      ctx.stroke();
      textStartX = ix + size + 22;
    }
  }

  // Prénom / Nom en dégradé en mode grille sombre
  ctx.font = "800 30px Arial, sans-serif";
  if (isDarkGrid) {
    const nameWidth = ctx.measureText(config.fullName).width || 240;
    const grad = ctx.createLinearGradient(
      textStartX,
      0,
      textStartX + nameWidth,
      0
    );
    grad.addColorStop(0, palette.primary);
    grad.addColorStop(1, palette.gradEnd);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = "#ffffff";
  }
  ctx.fillText(config.fullName, textStartX, 60);

  ctx.font = "500 14.5px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fillText(config.headline, textStartX, 86);

  if (config.availability) {
    ctx.font = "600 10.5px Arial, sans-serif";
    const badgeW = ctx.measureText(config.availability).width + 20;
    ctx.fillStyle = isDarkGrid
      ? `${palette.primary}33`
      : "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.roundRect(width - 40 - badgeW, 38, badgeW, 24, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(config.availability, width - 30 - badgeW, 54);
  }

  ctx.font = "400 11px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  const contactLine = [
    config.email,
    config.phone,
    config.location,
    config.website,
  ]
    .filter(Boolean)
    .join("   •   ");
  ctx.fillText(contactLine, textStartX, 114);

  const isSidebar = config.layout === "sidebar";
  const mainX = isSidebar ? 250 : 40;
  const mainW = isSidebar ? width - mainX - 40 : width - 80;

  if (isSidebar) {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, headerH, 224, height - headerH);
    ctx.strokeStyle = "#e4e4e7";
    ctx.beginPath();
    ctx.moveTo(224, headerH);
    ctx.lineTo(224, height);
    ctx.stroke();

    let sideY = headerH + 34;

    if (config.autoIncludeSkills && skills.length > 0) {
      ctx.fillStyle = palette.primary;
      ctx.font = "700 11px Arial, sans-serif";
      ctx.fillText("COMPÉTENCES", 26, sideY);
      sideY += 16;

      let chipX = 26;
      const chipMaxX = 200;
      ctx.font = "600 10px Arial, sans-serif";
      for (const skill of skills.slice(0, config.maxSkills)) {
        const w = ctx.measureText(skill.name).width + 14;
        if (chipX + w > chipMaxX && chipX > 26) {
          chipX = 26;
          sideY += 24;
        }
        ctx.fillStyle = palette.soft;
        ctx.beginPath();
        ctx.roundRect(chipX, sideY, w, 19, 5);
        ctx.fill();
        ctx.fillStyle = palette.text;
        ctx.fillText(skill.name, chipX + 7, sideY + 13);
        chipX += w + 5;
      }
      sideY += 42;
    }

    if (config.languages.length > 0) {
      ctx.fillStyle = palette.primary;
      ctx.font = "700 11px Arial, sans-serif";
      ctx.fillText("LANGUES", 26, sideY);
      sideY += 18;
      for (const lang of config.languages) {
        ctx.fillStyle = "#18181b";
        ctx.font = "700 11px Arial, sans-serif";
        ctx.fillText(lang.name, 26, sideY);
        sideY += 14;
        if (lang.level) {
          ctx.fillStyle = "#52525b";
          ctx.font = "400 10px Arial, sans-serif";
          ctx.fillText(lang.level, 26, sideY);
          sideY += 16;
        }
      }
      sideY += 12;
    }

    if (config.interests.length > 0) {
      ctx.fillStyle = palette.primary;
      ctx.font = "700 11px Arial, sans-serif";
      ctx.fillText("CENTRES D'INTÉRÊT", 26, sideY);
      sideY += 18;
      ctx.fillStyle = "#3f3f46";
      ctx.font = "400 11px Arial, sans-serif";
      for (const item of config.interests) {
        ctx.fillText(`• ${item}`, 26, sideY);
        sideY += 16;
      }
    }
  }

  let y = 172;
  const drawHeading = (label: string) => {
    if (y > height - 80) return false;
    ctx.fillStyle = palette.primary;
    ctx.font = "700 11px Arial, sans-serif";
    ctx.fillText(label.toUpperCase(), mainX, y);
    y += 6;
    ctx.fillStyle = palette.soft;
    ctx.fillRect(mainX, y, mainW, 2);
    y += 18;
    return true;
  };

  if (config.summary) {
    ctx.fillStyle = "#3f3f46";
    ctx.font = "400 11.5px Arial, sans-serif";
    y = wrapCanvasText(ctx, config.summary, mainX, y, mainW, 17, 4) + 14;
  }

  const visibleEdu = config.autoIncludeEducation ? educations : [];
  if (visibleEdu.length > 0 && drawHeading("Formations")) {
    const startLineY = y - 6;
    const itemCenters: number[] = [];
    const textX = mainX + 16;
    const textW = mainW - 16;

    for (const item of visibleEdu) {
      if (y > height - 70) break;
      itemCenters.push(y - 4);
      ctx.fillStyle = "#09090b";
      ctx.font = "700 12.5px Arial, sans-serif";
      ctx.fillText(item.title, textX, y);
      if (item.period) {
        ctx.fillStyle = palette.text;
        ctx.font = "600 10.5px Arial, sans-serif";
        const pw = ctx.measureText(item.period).width;
        ctx.fillText(item.period, mainX + mainW - pw, y);
      }
      y += 15;
      if (item.organization) {
        ctx.fillStyle = palette.primary;
        ctx.font = "600 11px Arial, sans-serif";
        ctx.fillText(item.organization, textX, y);
        y += 14;
      }
      if (item.description) {
        ctx.fillStyle = "#52525b";
        ctx.font = "400 10.5px Arial, sans-serif";
        y = wrapCanvasText(ctx, item.description, textX, y, textW, 15, 2) + 6;
      }
      y += 4;
    }

    const endLineY = Math.max(startLineY, y - 14);
    ctx.strokeStyle = palette.soft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mainX + 4, startLineY);
    ctx.lineTo(mainX + 4, endLineY);
    ctx.stroke();
    for (const cy of itemCenters) {
      ctx.fillStyle = palette.primary;
      ctx.beginPath();
      ctx.arc(mainX + 4, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const visibleExp = config.autoIncludeExperience ? experiences : [];
  if (visibleExp.length > 0 && drawHeading("Expériences professionnelles")) {
    const startLineY = y - 6;
    const itemCenters: number[] = [];
    const textX = mainX + 16;
    const textW = mainW - 16;

    for (const item of visibleExp) {
      if (y > height - 70) break;
      itemCenters.push(y - 4);
      ctx.fillStyle = "#09090b";
      ctx.font = "700 12.5px Arial, sans-serif";
      ctx.fillText(item.title, textX, y);

      if (item.period) {
        ctx.fillStyle = palette.text;
        ctx.font = "600 10.5px Arial, sans-serif";
        const pw = ctx.measureText(item.period).width;
        ctx.fillText(item.period, mainX + mainW - pw, y);
      }
      y += 15;
      if (item.organization) {
        ctx.fillStyle = palette.primary;
        ctx.font = "600 11px Arial, sans-serif";
        ctx.fillText(item.organization, textX, y);
        y += 14;
      }
      if (item.description) {
        ctx.fillStyle = "#52525b";
        ctx.font = "400 10.5px Arial, sans-serif";
        y = wrapCanvasText(ctx, item.description, textX, y, textW, 15, 3) + 6;
      }
      y += 6;
    }

    // Trait vertical de frise + points
    const endLineY = Math.max(startLineY, y - 14);
    ctx.strokeStyle = palette.soft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mainX + 4, startLineY);
    ctx.lineTo(mainX + 4, endLineY);
    ctx.stroke();
    for (const cy of itemCenters) {
      ctx.fillStyle = palette.primary;
      ctx.beginPath();
      ctx.arc(mainX + 4, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const visibleProjects = config.autoIncludeProjects
    ? projects.slice(0, config.maxProjects)
    : [];
  if (visibleProjects.length > 0 && drawHeading("Projets sélectionnés")) {
    for (const p of visibleProjects) {
      if (y > height - 75) break;
      ctx.fillStyle = "#fafafa";
      ctx.strokeStyle = "#e4e4e7";
      ctx.beginPath();
      ctx.roundRect(mainX, y - 10, mainW, 66, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#09090b";
      ctx.font = "700 12px Arial, sans-serif";
      ctx.fillText(p.title, mainX + 12, y + 6);
      if (p.period) {
        ctx.fillStyle = "#71717a";
        ctx.font = "500 10px Arial, sans-serif";
        const pw = ctx.measureText(p.period).width;
        ctx.fillText(p.period, mainX + mainW - 12 - pw, y + 6);
      }
      if (p.summary) {
        ctx.fillStyle = "#52525b";
        ctx.font = "400 10px Arial, sans-serif";
        wrapCanvasText(ctx, p.summary, mainX + 12, y + 22, mainW - 24, 13, 2);
      }
      if (p.technologies.length > 0) {
        ctx.fillStyle = palette.text;
        ctx.font = "600 9.5px Arial, sans-serif";
        ctx.fillText(
          p.technologies.slice(0, 6).join(" · "),
          mainX + 12,
          y + 49
        );
      }
      y += 76;
    }
  }

  for (const sec of config.customSections) {
    if (y > height - 80 || sec.items.length === 0) break;
    if (!drawHeading(sec.title)) break;
    for (const item of sec.items) {
      if (y > height - 60) break;
      ctx.fillStyle = "#09090b";
      ctx.font = "700 12px Arial, sans-serif";
      ctx.fillText(item.title, mainX, y);
      if (item.period) {
        ctx.fillStyle = palette.text;
        ctx.font = "600 10px Arial, sans-serif";
        const pw = ctx.measureText(item.period).width;
        ctx.fillText(item.period, mainX + mainW - pw, y);
      }
      y += 14;
      if (item.subtitle) {
        ctx.fillStyle = palette.primary;
        ctx.font = "600 10.5px Arial, sans-serif";
        ctx.fillText(item.subtitle, mainX, y);
        y += 13;
      }
      if (item.description) {
        ctx.fillStyle = "#52525b";
        ctx.font = "400 10px Arial, sans-serif";
        y = wrapCanvasText(ctx, item.description, mainX, y, mainW, 14, 2) + 4;
      }
      y += 4;
    }
  }

  const { linkedinUrl, githubUrl } = resolveCvFooterLinks(config, data.socials);
  const siteUrl = config.website?.trim() || data.websiteFallback || "";
  const formatFooterUrl = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
  if (
    config.showFooterLinks &&
    (config.footerText || siteUrl || linkedinUrl || githubUrl)
  ) {
    const footerH = 54;
    const footerY = height - footerH;
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, footerY, width, footerH);
    ctx.strokeStyle = "#e4e4e7";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, footerY);
    ctx.lineTo(width, footerY);
    ctx.stroke();

    if (config.footerText) {
      ctx.fillStyle = "#71717a";
      ctx.font = "400 9.5px Arial, sans-serif";
      ctx.fillText(config.footerText.slice(0, 125), 40, footerY + 20);
    }

    const linkTexts = [
      siteUrl ? formatFooterUrl(siteUrl) : "",
      linkedinUrl ? formatFooterUrl(linkedinUrl) : "",
      githubUrl ? formatFooterUrl(githubUrl) : "",
    ].filter(Boolean);
    if (linkTexts.length > 0) {
      ctx.font = "600 9.5px Arial, sans-serif";
      ctx.fillStyle = palette.primary;
      ctx.fillText(linkTexts.join("    •    "), 40, footerY + 38);
    }
  }

  const safeSlug =
    config.fullName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "cv";

  triggerCanvasDownload(canvas, `cv-${safeSlug}.png`);
}

/**
 * Exporte la signature / footer de mail en PNG haute résolution (2x)
 * reprenant le style quadrillé sombre de l'en-tête du CV.
 */
export async function downloadSignaturePng(data: CvResolvedData) {
  const { config, accentColor, heroImageUrl, socials } = data;
  const palette = CV_ACCENT_HEX[accentColor];

  const width = 820;
  const height = 156;
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, 18);
  ctx.clip();

  // Fond sombre + quadrillage fin
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 26) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 26) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  let x = 28;
  const photoUrl = resolveCvPhotoUrl(config, heroImageUrl);
  if (config.showHeroImage && photoUrl) {
    const heroImg = await loadImageElement(photoUrl);
    if (heroImg) {
      const size = 94;
      const iy = (height - size) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, iy, size, size, 16);
      ctx.clip();
      const ratio = Math.max(size / heroImg.width, size / heroImg.height);
      const dw = heroImg.width * ratio;
      const dh = heroImg.height * ratio;
      ctx.drawImage(heroImg, x + (size - dw) / 2, iy + (size - dh) / 2, dw, dh);
      ctx.restore();
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, iy, size, size, 16);
      ctx.stroke();
      x += size + 24;
    }
  }

  // Bloc identité + coordonnées + réseaux au centre
  if (config.signatureGreeting) {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "400 11px Arial, sans-serif";
    ctx.fillText(config.signatureGreeting, x, 34);
  }

  ctx.font = "800 25px Arial, sans-serif";
  const nw = ctx.measureText(config.fullName).width || 220;
  const grad = ctx.createLinearGradient(x, 0, x + nw, 0);
  grad.addColorStop(0, palette.primary);
  grad.addColorStop(1, palette.gradEnd);
  ctx.fillStyle = grad;
  ctx.fillText(config.fullName, x, 64);

  ctx.fillStyle = "#f4f4f5";
  ctx.font = "500 13.5px Arial, sans-serif";
  ctx.fillText(config.headline, x, 86);

  const contacts = [config.email, config.phone, config.location].filter(Boolean);
  if (contacts.length > 0) {
    ctx.fillStyle = "#a1a1aa";
    ctx.font = "400 11.5px Arial, sans-serif";
    ctx.fillText(contacts.join("  •  "), x, 110);
  }

  if (config.signatureShowSocials && socials.length > 0) {
    const socialText = socials
      .slice(0, 5)
      .map((s) => s.label)
      .join("   •   ");
    ctx.font = "600 11.5px Arial, sans-serif";
    const sw = ctx.measureText(socialText).width || 180;
    const socialGrad = ctx.createLinearGradient(x, 0, x + sw, 0);
    socialGrad.addColorStop(0, palette.primary);
    socialGrad.addColorStop(1, palette.gradEnd);
    ctx.fillStyle = socialGrad;
    ctx.fillText(socialText, x, 130);
  }

  // Badge disponibilité + bouton CTA alignés à droite
  if (config.signatureShowAvailability && config.availability) {
    ctx.font = "600 10.5px Arial, sans-serif";
    const bw = ctx.measureText(config.availability).width + 22;
    const bx = width - 28 - bw;
    ctx.fillStyle = `${palette.primary}33`;
    ctx.beginPath();
    ctx.roundRect(bx, 40, bw, 24, 12);
    ctx.fill();
    ctx.strokeStyle = `${palette.primary}88`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(config.availability, bx + 11, 56);
  }

  if (config.signatureCtaLabel) {
    ctx.font = "700 11.5px Arial, sans-serif";
    const cw = ctx.measureText(`${config.signatureCtaLabel} →`).width + 26;
    const cx = width - 28 - cw;
    const btnGrad = ctx.createLinearGradient(cx, 0, cx + cw, 0);
    btnGrad.addColorStop(0, palette.primary);
    btnGrad.addColorStop(1, palette.gradEnd);
    ctx.fillStyle = btnGrad;
    ctx.beginPath();
    ctx.roundRect(cx, height - 62, cw, 30, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${config.signatureCtaLabel} →`, cx + 13, height - 43);
  }

  ctx.restore();
  triggerCanvasDownload(canvas, "signature-mail.png");
}

/**
 * Exporte une bannière LinkedIn (ratio officiel 4:1 — 1584×396px, rendu 3x haute netteté)
 * reprenant le style quadrillé sombre, le nom en dégradé et la stack technique.
 * Le contenu est décalé vers la droite pour rester bien dégagé de la photo de profil LinkedIn.
 */
export async function downloadLinkedinBannerPng(
  data: CvResolvedData,
  options: {
    showTech?: boolean;
    showAvailability?: boolean;
    showSite?: boolean;
    scale?: 1 | 2 | 3;
  } = {}
) {
  const { config, accentColor, skills } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const showTech = options.showTech ?? true;
  const showAvailability = options.showAvailability ?? true;
  const showSite = options.showSite ?? true;

  const width = 1584;
  const height = 396;
  const scale = options.scale ?? 1;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Fond sombre + quadrillage net
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx < width; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 44) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Halos lumineux accentués
  const halo1 = ctx.createRadialGradient(
    width * 0.85,
    height * 0.25,
    20,
    width * 0.85,
    height * 0.25,
    420
  );
  halo1.addColorStop(0, `${palette.primary}55`);
  halo1.addColorStop(1, "transparent");
  ctx.fillStyle = halo1;
  ctx.fillRect(0, 0, width, height);

  const halo2 = ctx.createRadialGradient(
    width * 0.52,
    height * 0.92,
    20,
    width * 0.52,
    height * 0.92,
    360
  );
  halo2.addColorStop(0, `${palette.gradEnd}38`);
  halo2.addColorStop(1, "transparent");
  ctx.fillStyle = halo2;
  ctx.fillRect(0, 0, width, height);

  // Contenu décalé nettement à droite pour laisser respirer la photo de profil LinkedIn
  const contentX = 470;
  const maxContentRight = width - 72;

  const hasAvail = showAvailability && Boolean(config.availability);
  const visibleSkills = showTech ? skills.slice(0, 6) : [];
  const hasTech = visibleSkills.length > 0;
  const cleanUrl =
    showSite && config.website
      ? config.website.replace(/^https?:\/\//, "").replace(/\/+$/, "")
      : "";
  const hasSite = Boolean(cleanUrl);

  // Centrage vertical dynamique de l'ensemble du bloc texte
  const totalBlockH =
    (hasAvail ? 52 : 0) +
    76 + // Nom
    48 + // Titre
    (hasTech ? 56 : 0) +
    (hasSite ? 38 : 0);
  let y = Math.max(54, (height - totalBlockH) / 2);

  if (hasAvail) {
    ctx.font = "600 19px Arial, sans-serif";
    const bw = ctx.measureText(config.availability).width + 40;
    ctx.fillStyle = `${palette.primary}30`;
    ctx.beginPath();
    ctx.roundRect(contentX, y, bw, 40, 20);
    ctx.fill();
    ctx.strokeStyle = `${palette.primary}99`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(config.availability, contentX + 20, y + 26);
    y += 56;
  }

  // Nom en dégradé
  ctx.font = "800 72px Arial, sans-serif";
  const nw = ctx.measureText(config.fullName).width || 460;
  const grad = ctx.createLinearGradient(contentX, 0, contentX + nw, 0);
  grad.addColorStop(0, palette.primary);
  grad.addColorStop(1, palette.gradEnd);
  ctx.fillStyle = grad;
  ctx.fillText(config.fullName, contentX, y + 60);
  y += 78;

  // Sous-titre
  ctx.fillStyle = "#f4f4f5";
  ctx.font = "500 30px Arial, sans-serif";
  ctx.fillText(config.headline, contentX, y + 26);
  y += 48;

  // Stack technique en badges
  if (hasTech) {
    let chipX = contentX;
    ctx.font = "600 18px Arial, sans-serif";
    for (const skill of visibleSkills) {
      const tw = ctx.measureText(skill.name).width + 32;
      if (chipX + tw > maxContentRight) break;
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.roundRect(chipX, y + 6, tw, 38, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = "#e4e4e7";
      ctx.fillText(skill.name, chipX + 16, y + 31);
      chipX += tw + 12;
    }
    y += 58;
  }

  // Lien du site sous le reste du contenu, avec le même dégradé que le nom
  if (hasSite) {
    ctx.font = "600 22px Arial, sans-serif";
    const uw = ctx.measureText(cleanUrl).width || 220;
    const linkGrad = ctx.createLinearGradient(contentX, 0, contentX + uw, 0);
    linkGrad.addColorStop(0, palette.primary);
    linkGrad.addColorStop(1, palette.gradEnd);
    ctx.fillStyle = linkGrad;
    ctx.fillText(cleanUrl, contentX, y + 24);
  }

  triggerCanvasDownload(
    canvas,
    scale > 1 ? `banniere-linkedin-x${scale}.png` : "banniere-linkedin.png"
  );
}
