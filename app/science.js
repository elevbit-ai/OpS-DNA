/**
 * OpS DNA — motor científico educacional
 * Bases: código genético padrão (IUPAC/NCBI), complementaridade Watson–Crick,
 * GC content, tradução, ORFs, loci educacionais de genes humanos.
 * NÃO é ferramenta clínica/diagnóstica.
 */
(function (global) {
  "use strict";

  const COMP = { A: "T", T: "A", C: "G", G: "C", U: "A", N: "N" };
  const RNA_MAP = { A: "U", T: "A", C: "G", G: "C", N: "N" };
  const DNA_FROM_RNA = { A: "T", U: "A", C: "G", G: "C", N: "N" };

  // Código genético padrão (tabela 1 NCBI) — mRNA codons → aminoácido (1 letra)
  const CODON_TABLE = {
    UUU: "F", UUC: "F", UUA: "L", UUG: "L",
    CUU: "L", CUC: "L", CUA: "L", CUG: "L",
    AUU: "I", AUC: "I", AUA: "I", AUG: "M",
    GUU: "V", GUC: "V", GUA: "V", GUG: "V",
    UCU: "S", UCC: "S", UCA: "S", UCG: "S",
    CCU: "P", CCC: "P", CCA: "P", CCG: "P",
    ACU: "T", ACC: "T", ACA: "T", ACG: "T",
    GCU: "A", GCC: "A", GCA: "A", GCG: "A",
    UAU: "Y", UAC: "Y", UAA: "*", UAG: "*",
    CAU: "H", CAC: "H", CAA: "Q", CAG: "Q",
    AAU: "N", AAC: "N", AAA: "K", AAG: "K",
    GAU: "D", GAC: "D", GAA: "E", GAG: "E",
    UGU: "C", UGC: "C", UGA: "*", UGG: "W",
    CGU: "R", CGC: "R", CGA: "R", CGG: "R",
    AGU: "S", AGC: "S", AGA: "R", AGG: "R",
    GGU: "G", GGC: "G", GGA: "G", GGG: "G",
  };

  const AA_NAME = {
    A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", Q: "Gln", E: "Glu",
    G: "Gly", H: "His", I: "Ile", L: "Leu", K: "Lys", M: "Met", F: "Phe",
    P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val", "*": "STOP",
  };

  /**
   * Fragmentos educacionais curtos inspirados em regiões conhecidas
   * (ilustrativos — NÃO são sequências genômicas completas do GRCh38).
   * Referências conceituais: HBB Glu6Val (rs334), LCT −13910 C>T (rs4988235),
   * ACTN3 R577X (rs1815739), MC1R variantes de pigmentação.
   */
  const LOCI = {
    HBB: {
      name: "HBB (beta-globina)",
      chrom: "11p15.4",
      note: "Demo do SNP rs334: GAG→GTG (Glu6Val) associado à anemia falciforme em homozigose.",
      wild: "ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG",
      mut:  "ATGGTGCACCTGACTCCTGTGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG",
      snpPos: 19, // 0-based no fragmento (GAG→GTG)
      trait: "Hemoglobina / falciforme (educacional)",
    },
    LCT: {
      name: "LCT enhancer (MCM6)",
      chrom: "2q21",
      note: "Região regulatória associada a persistência de lactase (rs4988235 C>T em europeus).",
      wild: "GGCTCAAAGAACAATCTCTGCCCTCCACCCACTCTACACTGACCCTATCTCGCCTTATAGGTAAAGACCTACAATGTACTAGTAGGCCTCTGCG",
      mut:  "GGCTCAAAGAACAATCTCTGCCCTCCACCCACTCTACACTGACCCTATCTCGCCTTATAGGTAAGGACCTACAATGTACTAGTAGGCCTCTGCG",
      snpPos: 67,
      trait: "Digestão de lactose (educacional)",
    },
    ACTN3: {
      name: "ACTN3 (alfa-actinina-3)",
      chrom: "11q13.2",
      note: "SNP R577X (C>T) gera códon de parada; frequente em atletas de endurance vs potência.",
      wild: "CCCGAGGCTGAGCAGATCGAGAGGCAGCTGCGGGAGAAGCTGCTGCTGGACGGCATCGACTACCTGGCCCGCCAGGTCAAGGTGGACGGCATC",
      mut:  "CCCGAGGCTGAGCAGATCGAGAGGCAGCTGCGGGAGAAGCTGCTGCTGGACGGCATCGACTACCTGGCCTGCCAGGTCAAGGTGGACGGCATC",
      snpPos: 66,
      trait: "Fibra muscular / desempenho (educacional)",
    },
    MC1R: {
      name: "MC1R (receptor melanocortina-1)",
      chrom: "16q24.3",
      note: "Locus clássico de pigmentação; variantes associadas a cabelo ruivo / pele clara em estudos de genética de populações.",
      wild: "ATGGCTGTGCAGGGATCCCGGAGCGCCAGCGCCCGCTTCTGCAGCACCGCCCGGCTGCCGCCGCCTGCCGCTGCCGCCGCTGCCGCCGCCGCC",
      mut:  "ATGGCTGTGCAGGGATCCCGGAGCGCCAGCGCCCGCTTCTGCAGCACCACCCGGCTGCCGCCGCCTGCCGCTGCCGCCGCTGCCGCCGCCGCC",
      snpPos: 48,
      trait: "Pigmentação (educacional)",
    },
    FOXP2: {
      name: "FOXP2 (forkhead box P2)",
      chrom: "7q31.1",
      note: "Gene ligado a desenvolvimento da fala/linguagem; altamente conservado em mamíferos.",
      wild: "ATGCACGCAGCACAGCCCTTGCAGCCCACGCAGCCGCAGCCGCCGCAGCAGCAGCAGCAGCAGCAGCCGCAGCAGCCGCAGCAGCCGCAGCCG",
      mut:  "ATGCACGCAGCACAGCCCTTGCAGCCCACGCAGCCGCAGCCGCCGCAGCAGCAGCAGCAGCAGCAGCCGCAGCAGCCACAGCAGCCGCAGCCG",
      snpPos: 72,
      trait: "Fala / linguagem (educacional)",
    },
    REF_DEMO: {
      name: "Demonstração GRCh38-style",
      chrom: "simulado",
      note: "Sequência sintética educacional com ORF iniciando em ATG e parando em TAA.",
      wild: "GGGAAATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAGACTAAGGGCGAATTCCAGCACACTGGCGGCCGTTACTAGTGGATCCGAGCTCG",
      mut:  "GGGAAATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAGACTAAGGGCGAATTCCAGCACACTGGCGGCCGTTACTAGTGGATCCGAGCTCG",
      snpPos: -1,
      trait: "ORF de demonstração",
    },
  };

  const ANCESTRY_PRESETS = {
    // Apenas composição de base / GC típica educativa — NÃO fenótipo racial
    balanced: { label: "Genoma humano (GC ~41%)", gcTarget: 0.41, seed: 42 },
    high_gc:  { label: "Região rica em GC (CpG-like)", gcTarget: 0.58, seed: 7 },
    low_gc:   { label: "Região pobre em GC (AT-rich)", gcTarget: 0.32, seed: 99 },
    coding:   { label: "Pseudo-CDS (ORF densa)", gcTarget: 0.48, seed: 13, forceOrf: true },
  };

  function cleanDNA(s) {
    return String(s || "")
      .toUpperCase()
      .replace(/[^ATCGN]/g, "");
  }

  function cleanRNA(s) {
    return String(s || "")
      .toUpperCase()
      .replace(/[^AUCGN]/g, "");
  }

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function complement(dna) {
    return cleanDNA(dna).split("").map((b) => COMP[b] || "N").join("");
  }

  function reverseComplement(dna) {
    return complement(dna).split("").reverse().join("");
  }

  function transcribe(dna) {
    // Fita molde → mRNA: usamos convenção educacional: DNA coding (sense) T→U
    return cleanDNA(dna).split("").map((b) => (b === "T" ? "U" : b)).join("");
  }

  function translate(rna, frame = 0) {
    const r = cleanRNA(rna);
    const aa = [];
    const codons = [];
    for (let i = frame; i + 2 < r.length; i += 3) {
      const c = r.slice(i, i + 3);
      const a = CODON_TABLE[c] || "X";
      aa.push(a);
      codons.push({ codon: c, aa: a, name: AA_NAME[a] || "?", pos: i });
      if (a === "*") break;
    }
    return { protein: aa.join(""), codons };
  }

  function findORFs(dna, minAa = 10) {
    const rna = transcribe(dna);
    const orfs = [];
    for (let frame = 0; frame < 3; frame++) {
      for (let i = frame; i + 2 < rna.length; i += 3) {
        if (rna.slice(i, i + 3) === "AUG") {
          const { protein, codons } = translate(rna.slice(i), 0);
          if (protein.length >= minAa) {
            orfs.push({
              frame: frame + 1,
              start: i,
              end: i + protein.length * 3,
              lengthAa: protein.replace("*", "").length,
              protein: protein.replace("*", ""),
              hasStop: protein.includes("*"),
            });
          }
        }
      }
    }
    return orfs.sort((a, b) => b.lengthAa - a.lengthAa).slice(0, 12);
  }

  function baseComposition(dna) {
    const s = cleanDNA(dna);
    const n = Math.max(s.length, 1);
    const counts = { A: 0, T: 0, C: 0, G: 0, N: 0 };
    for (const b of s) counts[b] = (counts[b] || 0) + 1;
    const gc = (counts.G + counts.C) / n;
    const at = (counts.A + counts.T) / n;
    return {
      length: s.length,
      counts,
      gc,
      at,
      gcPct: +(gc * 100).toFixed(2),
      atPct: +(at * 100).toFixed(2),
      meltingApproxC: s.length
        ? +(64.9 + 41 * (counts.G + counts.C - 16.4) / s.length).toFixed(1)
        : 0, // Wallace-like approx for oligos; educacional
    };
  }

  function generateSequence(len, gcTarget, seed) {
    const rnd = mulberry32(seed >>> 0);
    const out = [];
    for (let i = 0; i < len; i++) {
      const r = rnd();
      if (r < gcTarget / 2) out.push("G");
      else if (r < gcTarget) out.push("C");
      else if (r < gcTarget + (1 - gcTarget) / 2) out.push("A");
      else out.push("T");
    }
    return out.join("");
  }

  function forceOrf(seq) {
    // Garante AUG no início e TAA no fim (via DNA coding ATG...TAA)
    let s = cleanDNA(seq);
    if (s.length < 30) s = s + generateSequence(60, 0.45, 1);
    s = "ATG" + s.slice(3, Math.max(3, s.length - 3));
    // Ajusta comprimento múltiplo de 3
    while (s.length % 3 !== 0) s += "C";
    return s.slice(0, -3) + "TAA";
  }

  function pointMutate(dna, pos, base) {
    const s = cleanDNA(dna).split("");
    if (pos < 0 || pos >= s.length) return cleanDNA(dna);
    s[pos] = base;
    return s.join("");
  }

  function randomMutate(dna, rate, seed) {
    const rnd = mulberry32((seed || Date.now()) >>> 0);
    const bases = ["A", "T", "C", "G"];
    return cleanDNA(dna)
      .split("")
      .map((b) => {
        if (rnd() < rate) {
          let nb = bases[(rnd() * 4) | 0];
          while (nb === b) nb = bases[(rnd() * 4) | 0];
          return nb;
        }
        return b;
      })
      .join("");
  }

  function insertBases(dna, pos, insert) {
    const s = cleanDNA(dna);
    const i = Math.max(0, Math.min(pos, s.length));
    return s.slice(0, i) + cleanDNA(insert) + s.slice(i);
  }

  function deleteBases(dna, pos, count) {
    const s = cleanDNA(dna);
    const i = Math.max(0, Math.min(pos, s.length));
    return s.slice(0, i) + s.slice(i + Math.max(0, count));
  }

  function buildComposite(presetKey, locusKey, variant) {
    const preset = ANCESTRY_PRESETS[presetKey] || ANCESTRY_PRESETS.balanced;
    const locus = LOCI[locusKey] || LOCI.REF_DEMO;
    const core = variant === "mutant" && locus.mut ? locus.mut : locus.wild;
    let flanks = generateSequence(48, preset.gcTarget, preset.seed + locusKey.length);
    let seq = flanks.slice(0, 24) + core + flanks.slice(24);
    if (preset.forceOrf) seq = forceOrf(seq);
    return {
      dna: seq,
      locus,
      preset,
      variant: variant || "wild",
      snpAbs: locus.snpPos >= 0 ? 24 + locus.snpPos : -1,
    };
  }

  function diffPositions(a, b) {
    const x = cleanDNA(a);
    const y = cleanDNA(b);
    const n = Math.min(x.length, y.length);
    const diffs = [];
    for (let i = 0; i < n; i++) if (x[i] !== y[i]) diffs.push(i);
    if (x.length !== y.length) diffs.push({ type: "length", a: x.length, b: y.length });
    return diffs;
  }

  function mutationType(codonFrom, codonTo) {
    const aa1 = CODON_TABLE[codonFrom] || "X";
    const aa2 = CODON_TABLE[codonTo] || "X";
    if (codonFrom === codonTo) return "none";
    if (aa1 === aa2) return "sinônima (silenciosa)";
    if (aa2 === "*") return "nonsense (parada)";
    if (aa1 === "*") return "readthrough";
    return "missense (troca de AA)";
  }

  global.OpSDNAScience = {
    COMP,
    CODON_TABLE,
    AA_NAME,
    LOCI,
    ANCESTRY_PRESETS,
    cleanDNA,
    cleanRNA,
    complement,
    reverseComplement,
    transcribe,
    translate,
    findORFs,
    baseComposition,
    generateSequence,
    forceOrf,
    pointMutate,
    randomMutate,
    insertBases,
    deleteBases,
    buildComposite,
    diffPositions,
    mutationType,
  };
})(window);
