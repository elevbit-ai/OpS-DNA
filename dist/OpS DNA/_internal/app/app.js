/* OpS DNA — UI + visualização 3D + relatórios */
(function () {
  "use strict";
  const S = window.OpSDNAScience;

  const state = {
    dna: "",
    locusKey: "HBB",
    presetKey: "balanced",
    variant: "wild",
    snpAbs: -1,
    selectedPos: -1,
  };

  const el = {
    dnaDisplay: document.getElementById("dna-display"),
    rnaDisplay: document.getElementById("rna-display"),
    proteinDisplay: document.getElementById("protein-display"),
    status: document.getElementById("dna-status"),
    log: document.getElementById("log"),
    locus: document.getElementById("locus-selector"),
    preset: document.getElementById("preset-selector"),
    variant: document.getElementById("variant-selector"),
    rawInput: document.getElementById("raw-dna"),
    orfTable: document.getElementById("orf-body"),
    geneNote: document.getElementById("gene-note"),
    hud: document.getElementById("hud-info"),
  };

  function log(msg, kind) {
    const d = document.createElement("div");
    d.className = "log-entry" + (kind ? " " + kind : "");
    d.textContent = "> " + msg;
    el.log.prepend(d);
  }

  function setStat(id, value) {
    const n = document.getElementById(id);
    if (n) n.textContent = value;
  }

  function setMeter(id, pct) {
    const fill = document.getElementById(id);
    if (fill) fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
  }

  function renderBases(container, seq, opts) {
    opts = opts || {};
    const isRNA = !!opts.rna;
    container.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (let i = 0; i < seq.length; i++) {
      const b = seq[i];
      const span = document.createElement("span");
      span.className = "base base-" + (b === "U" ? "U" : b);
      span.textContent = b;
      span.dataset.i = i;
      if (!isRNA) {
        if (i === state.snpAbs) span.classList.add("snp-mark");
        if (i === state.selectedPos) span.classList.add("gene-hit");
        span.title = "Posição " + (i + 1) + " · base " + b;
        span.addEventListener("click", () => {
          state.selectedPos = i;
          el.status.textContent =
            "STATUS: pos " + (i + 1) + " = " + b + " | comp = " + (S.COMP[b] || "N");
          renderAll();
        });
      }
      frag.appendChild(span);
      if ((i + 1) % 10 === 0) frag.appendChild(document.createTextNode(" "));
      if ((i + 1) % 60 === 0) frag.appendChild(document.createElement("br"));
    }
    container.appendChild(frag);
  }

  function renderORFs() {
    const orfs = S.findORFs(state.dna, 8);
    el.orfTable.innerHTML = "";
    if (!orfs.length) {
      el.orfTable.innerHTML =
        '<tr><td colspan="5">Nenhuma ORF ≥ 8 AA encontrada</td></tr>';
      return;
    }
    orfs.forEach((o) => {
      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        o.frame +
        "</td><td>" +
        (o.start + 1) +
        "</td><td>" +
        o.end +
        "</td><td>" +
        o.lengthAa +
        "</td><td title='" +
        o.protein +
        "'>" +
        o.protein.slice(0, 18) +
        (o.protein.length > 18 ? "…" : "") +
        "</td>";
      el.orfTable.appendChild(tr);
    });
  }

  function renderAll() {
    const dna = S.cleanDNA(state.dna);
    state.dna = dna;
    const comp = S.baseComposition(dna);
    const rna = S.transcribe(dna);
    const tr = S.translate(rna, 0);

    renderBases(el.dnaDisplay, dna);
    renderBases(el.rnaDisplay, rna, { rna: true });
    el.proteinDisplay.innerHTML =
      '<span style="color:#9adbb8">' +
      (tr.protein || "—") +
      "</span>" +
      ' <span style="color:#666;font-size:11px">(' +
      tr.codons.length +
      " códons, frame +1)</span>";

    setStat("stat-len", comp.length + " nt");
    setStat("stat-gc", comp.gcPct + "%");
    setStat("stat-at", comp.atPct + "%");
    setStat("stat-tm", comp.meltingApproxC + " °C*");
    setStat("stat-a", comp.counts.A);
    setStat("stat-t", comp.counts.T);
    setStat("stat-c", comp.counts.C);
    setStat("stat-g", comp.counts.G);

    setMeter("fill-gc", comp.gcPct);
    setMeter("fill-at", comp.atPct);
    document.getElementById("val-gc").textContent = comp.gcPct + "%";
    document.getElementById("val-at").textContent = comp.atPct + "%";

    const locus = S.LOCI[state.locusKey];
    if (locus) {
      el.geneNote.innerHTML =
        "<strong>" +
        locus.name +
        "</strong> · " +
        locus.chrom +
        "<br>" +
        locus.note +
        "<br><em>Traço educacional:</em> " +
        locus.trait;
    }

    renderORFs();
    el.hud.innerHTML =
      "OpS DNA · <b>" +
      (locus ? locus.name : "custom") +
      "</b> · " +
      comp.length +
      " nt · GC " +
      comp.gcPct +
      "%";

    el.status.textContent =
      "STATUS: " +
      comp.length +
      " nt | GC " +
      comp.gcPct +
      "% | ORF frame1: " +
      (tr.protein.replace("*", "") || "—").slice(0, 24);

    if (window.dnaHelix) window.dnaHelix.setSequence(dna.slice(0, 120));
  }

  function loadBuilt() {
    const built = S.buildComposite(state.presetKey, state.locusKey, state.variant);
    state.dna = built.dna;
    state.snpAbs = built.snpAbs;
    el.rawInput.value = state.dna;
    log(
      "Carregado " +
        built.locus.name +
        " (" +
        state.variant +
        ") · GC alvo " +
        (built.preset.gcTarget * 100).toFixed(0) +
        "%",
      "ok"
    );
    renderAll();
  }

  // ---- actions ----
  window.opsDNA = {
    load: loadBuilt,
    applyRaw() {
      state.dna = S.cleanDNA(el.rawInput.value);
      state.snpAbs = -1;
      log("Sequência manual aplicada (" + state.dna.length + " nt)");
      renderAll();
    },
    complement() {
      state.dna = S.complement(state.dna);
      el.rawInput.value = state.dna;
      log("Complemento Watson–Crick aplicado");
      renderAll();
    },
    revComp() {
      state.dna = S.reverseComplement(state.dna);
      el.rawInput.value = state.dna;
      log("Reverso-complemento aplicado");
      renderAll();
    },
    mutate() {
      state.dna = S.randomMutate(state.dna, 0.03, Date.now());
      el.rawInput.value = state.dna;
      log("Mutação pontual aleatória (~3% das bases)", "warn");
      renderAll();
    },
    snpFlip() {
      if (state.snpAbs < 0 || state.snpAbs >= state.dna.length) {
        log("Nenhum SNP educacional marcado neste locus", "warn");
        return;
      }
      const b = state.dna[state.snpAbs];
      const map = { A: "G", G: "A", C: "T", T: "C" };
      state.dna = S.pointMutate(state.dna, state.snpAbs, map[b] || "A");
      el.rawInput.value = state.dna;
      log("SNP educacional invertido na pos " + (state.snpAbs + 1) + " (" + b + "→" + state.dna[state.snpAbs] + ")", "warn");
      renderAll();
    },
    insertAt() {
      const pos = state.selectedPos >= 0 ? state.selectedPos : Math.floor(state.dna.length / 2);
      state.dna = S.insertBases(state.dna, pos, "ATG");
      el.rawInput.value = state.dna;
      log("Inserção ATG na posição " + (pos + 1) + " (indel / frameshift possível)", "warn");
      renderAll();
    },
    deleteAt() {
      const pos = state.selectedPos >= 0 ? state.selectedPos : 0;
      state.dna = S.deleteBases(state.dna, pos, 3);
      el.rawInput.value = state.dna;
      log("Deleção de 3 nt na posição " + (pos + 1), "warn");
      renderAll();
    },
    reset() {
      loadBuilt();
    },
    exportJSON() {
      const comp = S.baseComposition(state.dna);
      const rna = S.transcribe(state.dna);
      const tr = S.translate(rna, 0);
      const data = {
        product: "OpS DNA",
        author: "Joaquim Pedro de Morais Filho",
        brand: "USAcomment.com",
        disclaimer: "Educacional — não clínico",
        locus: state.locusKey,
        variant: state.variant,
        dna: state.dna,
        rna,
        protein: tr.protein,
        composition: comp,
        orfs: S.findORFs(state.dna, 8),
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "OpS_DNA_" + state.locusKey + ".json";
      a.click();
      log("JSON exportado", "ok");
    },
    exportPDF() {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const comp = S.baseComposition(state.dna);
      const rna = S.transcribe(state.dna);
      const tr = S.translate(rna, 0);
      const locus = S.LOCI[state.locusKey];

      doc.setFillColor(5, 5, 8);
      doc.rect(0, 0, 210, 297, "F");
      doc.setTextColor(0, 243, 255);
      doc.setFontSize(16);
      doc.text("OpS DNA — Relatório Genômico Educacional", 20, 20);
      doc.setFontSize(10);
      doc.setTextColor(180, 180, 190);
      doc.text("by Joaquim Pedro de Morais Filho · USAcomment.com", 20, 28);
      doc.setTextColor(255, 238, 0);
      doc.setFontSize(9);
      doc.text("AVISO: simulação educacional. Não usar para diagnóstico, terapia ou decisão médica.", 20, 36);

      doc.setTextColor(0, 243, 255);
      doc.setFontSize(12);
      doc.text("1. Identificação do locus", 20, 48);
      doc.setTextColor(200, 210, 220);
      doc.setFontSize(10);
      let y = 56;
      const lines = [
        "Locus: " + (locus ? locus.name : state.locusKey),
        "Cromossomo (ref.): " + (locus ? locus.chrom : "—"),
        "Variante demo: " + state.variant,
        "Traço educacional: " + (locus ? locus.trait : "—"),
        "Comprimento: " + comp.length + " nt",
        "GC: " + comp.gcPct + "% | AT: " + comp.atPct + "%",
        "Tm oligo (aprox. educacional): " + comp.meltingApproxC + " °C",
        "Proteína (frame +1, até STOP): " + (tr.protein || "—"),
      ];
      lines.forEach((L) => {
        doc.text(L, 20, y);
        y += 7;
      });

      y += 4;
      doc.setTextColor(0, 243, 255);
      doc.setFontSize(12);
      doc.text("2. Sequência DNA (primeiros 240 nt)", 20, y);
      y += 8;
      doc.setFont("courier");
      doc.setFontSize(8);
      doc.setTextColor(100, 255, 160);
      const chunk = state.dna.slice(0, 240).match(/.{1,60}/g) || [];
      chunk.forEach((line) => {
        doc.text(line, 20, y);
        y += 5;
      });

      y += 8;
      doc.setFont("helvetica");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 130);
      doc.text("Assinatura digital: Joaquim Pedro de Morais Filho | USAcomment.com | OpS DNA", 105, 285, {
        align: "center",
      });
      doc.save("OpS_DNA_" + state.locusKey + ".pdf");
      log("PDF exportado", "ok");
    },
  };

  // selectors
  el.locus.addEventListener("change", () => {
    state.locusKey = el.locus.value;
    loadBuilt();
  });
  el.preset.addEventListener("change", () => {
    state.presetKey = el.preset.value;
    loadBuilt();
  });
  el.variant.addEventListener("change", () => {
    state.variant = el.variant.value;
    loadBuilt();
  });

  // ---- Three.js DNA helix ----
  function initHelix() {
    const container = document.getElementById("canvas-container");
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050508, 0.08);
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x334455, 0.9);
    scene.add(ambient);
    const light = new THREE.PointLight(0x00f3ff, 1.2, 40);
    light.position.set(6, 4, 10);
    scene.add(light);
    const light2 = new THREE.PointLight(0xff0055, 0.7, 40);
    light2.position.set(-6, -2, 8);
    scene.add(light2);

    const group = new THREE.Group();
    scene.add(group);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;

    const colors = { A: 0xff6b6b, T: 0xfeca57, C: 0x48dbfb, G: 0x1dd1a1, N: 0x666666 };
    let spheres = [];

    function clearGroup() {
      while (group.children.length) {
        const c = group.children.pop();
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      }
      spheres = [];
    }

    function setSequence(seq) {
      clearGroup();
      const s = S.cleanDNA(seq);
      const n = s.length;
      const backboneMat = new THREE.MeshStandardMaterial({
        color: 0x00f3ff,
        emissive: 0x003344,
        metalness: 0.2,
        roughness: 0.4,
      });
      const curvePts1 = [];
      const curvePts2 = [];
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(n - 1, 1);
        const ang = t * Math.PI * 6;
        const y = (t - 0.5) * 10;
        const r = 1.6;
        const x1 = Math.cos(ang) * r;
        const z1 = Math.sin(ang) * r;
        const x2 = Math.cos(ang + Math.PI) * r;
        const z2 = Math.sin(ang + Math.PI) * r;
        curvePts1.push(new THREE.Vector3(x1, y, z1));
        curvePts2.push(new THREE.Vector3(x2, y, z2));

        const base = s[i];
        const pair = S.COMP[base] || "N";
        const geo = new THREE.SphereGeometry(0.12, 10, 10);
        const m1 = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ color: colors[base] || 0x888, emissive: colors[base] || 0x222, emissiveIntensity: 0.25 })
        );
        m1.position.set(x1, y, z1);
        group.add(m1);
        spheres.push(m1);

        const m2 = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ color: colors[pair] || 0x888, emissive: colors[pair] || 0x222, emissiveIntensity: 0.2 })
        );
        m2.position.set(x2, y, z2);
        group.add(m2);

        // hydrogen-bond bar
        const mid = new THREE.Vector3((x1 + x2) / 2, y, (z1 + z2) / 2);
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, r * 2 - 0.2, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })
        );
        bar.position.copy(mid);
        bar.lookAt(new THREE.Vector3(x2, y, z2));
        bar.rotateX(Math.PI / 2);
        group.add(bar);
      }

      // backbones
      if (curvePts1.length > 1) {
        const c1 = new THREE.CatmullRomCurve3(curvePts1);
        const t1 = new THREE.TubeGeometry(c1, Math.max(n * 2, 8), 0.06, 6, false);
        group.add(new THREE.Mesh(t1, backboneMat));
        const c2 = new THREE.CatmullRomCurve3(curvePts2);
        const t2 = new THREE.TubeGeometry(c2, Math.max(n * 2, 8), 0.06, 6, false);
        group.add(
          new THREE.Mesh(
            t2,
            new THREE.MeshStandardMaterial({ color: 0xff0055, emissive: 0x330011, metalness: 0.2, roughness: 0.4 })
          )
        );
      }
    }

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.dnaHelix = { setSequence };
  }

  // boot
  document.addEventListener("DOMContentLoaded", () => {
    // populate selectors
    Object.keys(S.LOCI).forEach((k) => {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = S.LOCI[k].name;
      el.locus.appendChild(o);
    });
    Object.keys(S.ANCESTRY_PRESETS).forEach((k) => {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = S.ANCESTRY_PRESETS[k].label;
      el.preset.appendChild(o);
    });
    el.locus.value = "HBB";
    el.preset.value = "balanced";
    el.variant.value = "wild";
    initHelix();
    loadBuilt();
    log("OpS DNA online · motor científico educacional", "ok");
    log("Código genético: tabela padrão NCBI · pares A-T / C-G");
  });
})();
