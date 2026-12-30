import * as pdfjsLib from 'pdfjs-dist';
import {
  buildYoutubeSearchUrl,
  type FlowchartLectureData,
  type LectureStage
} from '../data/lectureGenerator';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
}

export interface PdfLectureRecord {
  id: string;
  fileName: string;
  title: string;
  category: string;
  pageCount: number;
  wordCount: number;
  uploadedAt: string;
  keywords: string[];
  summary: string;
  lecture: FlowchartLectureData;
  pageSnippets: Array<{ pageNumber: number; excerpt: string }>;
}

export const PDF_CATEGORIES = [
  'Physics & Cosmology',
  'Artificial Intelligence',
  'Neuroscience & Biology',
  'Mathematics & Logic',
  'Materials & Energy',
  'Civilization & Systems',
  'Course Notes',
  'Research Papers'
] as const;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were', 'have', 'has',
  'had', 'not', 'but', 'can', 'will', 'all', 'one', 'our', 'out', 'use', 'used', 'using',
  'into', 'over', 'such', 'than', 'then', 'them', 'they', 'their', 'there', 'these', 'those',
  'which', 'while', 'where', 'when', 'what', 'also', 'more', 'most', 'some', 'only', 'other',
  'between', 'through', 'about', 'under', 'after', 'before', 'each', 'both', 'been', 'being',
  'into', 'upon', 'within', 'without', 'may', 'might', 'must', 'could', 'would', 'should',
  'figure', 'table', 'section', 'page', 'et', 'al', 'however', 'therefore', 'thus', 'based'
]);

const CATEGORY_SIGNALS: Array<{ category: string; words: string[] }> = [
  { category: 'Physics & Cosmology', words: ['quantum', 'relativity', 'spacetime', 'particle', 'photon', 'gravity', 'entropy', 'cosmology', 'hamiltonian', 'wavefunction'] },
  { category: 'Artificial Intelligence', words: ['neural', 'transformer', 'attention', 'machine learning', 'deep learning', 'model', 'training', 'inference', 'token', 'llm', 'gradient'] },
  { category: 'Neuroscience & Biology', words: ['neuron', 'cortex', 'synapse', 'protein', 'genome', 'dna', 'rna', 'cell', 'biology', 'clinical', 'enzyme', 'brain'] },
  { category: 'Mathematics & Logic', words: ['theorem', 'proof', 'lemma', 'manifold', 'topology', 'algebra', 'matrix', 'probability', 'convergence', 'category', 'operator'] },
  { category: 'Materials & Energy', words: ['superconductor', 'battery', 'fusion', 'plasma', 'semiconductor', 'photonics', 'crystal', 'electrolyte', 'thermal', 'alloy', 'solar'] },
  { category: 'Civilization & Systems', words: ['infrastructure', 'governance', 'policy', 'urban', 'economic', 'society', 'history', 'institution', 'trade', 'civic', 'public'] }
];

function cleanWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"(\[])/)
    .map((s) => cleanWhitespace(s))
    .filter((s) => s.length >= 28 && s.length <= 420);
}

function extractTopKeywords(fullText: string, limit = 8): string[] {
  const counts = new Map<string, number>();
  const words = fullText.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) ?? [];
  for (const w of words) {
    if (STOP_WORDS.has(w) || /^\d+$/.test(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

export function inferPdfCategory(title: string, fullText: string): string {
  const sample = `${title} ${fullText.slice(0, 6000)}`.toLowerCase();
  let best = 'Research Papers';
  let bestScore = 0;
  for (const sig of CATEGORY_SIGNALS) {
    let score = 0;
    for (const w of sig.words) {
      if (sample.includes(w)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = sig.category;
    }
  }
  return best;
}

function sliceBalanced(sentences: string[], startFrac: number, endFrac: number, maxItems: number): string[] {
  if (sentences.length === 0) return [];
  const start = Math.floor(sentences.length * startFrac);
  const end = Math.max(start + 1, Math.floor(sentences.length * endFrac));
  return sentences.slice(start, end).slice(0, maxItems);
}

function makeBullets(sentences: string[], fallback: string[]): string[] {
  const chosen = sentences
    .filter((s) => s.length >= 30)
    .slice(0, 4)
    .map((s) => (s.length > 175 ? `${s.slice(0, 172)}…` : s));
  return chosen.length > 0 ? chosen : fallback;
}

export async function extractPdfToFlowchartLecture(
  file: File,
  chosenCategory?: string
): Promise<PdfLectureRecord> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const pages: ExtractedPdfPage[] = [];
  const maxPagesToParse = Math.min(pageCount, 60);

  for (let p = 1; p <= maxPagesToParse; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const rawStrings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    const text = cleanWhitespace(rawStrings.join(' '));
    if (text.length > 0) {
      pages.push({ pageNumber: p, text });
    }
  }

  const fullText = pages.map((p) => p.text).join(' ');
  const wordCount = fullText ? fullText.split(/\s+/).filter(Boolean).length : 0;

  if (wordCount < 15) {
    throw new Error(
      'No selectable text was found in this PDF (it may be a scanned image-only PDF). Upload a text-based PDF to generate a flowchart lecture.'
    );
  }

  const baseTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
  const keywords = extractTopKeywords(fullText, 8);
  const category = chosenCategory?.trim() || inferPdfCategory(baseTitle, fullText);

  const allSentences = splitSentences(fullText);
  const introBlock = sliceBalanced(allSentences, 0, 0.16, 4);
  const conceptBlock = sliceBalanced(allSentences, 0.16, 0.34, 5);
  const coreBlock = sliceBalanced(allSentences, 0.34, 0.50, 4);
  const branchABlock = sliceBalanced(allSentences, 0.50, 0.66, 5);
  const branchBBlock = sliceBalanced(allSentences, 0.66, 0.80, 5);
  const riskBlock = sliceBalanced(allSentences, 0.80, 0.90, 4);
  const conclusionBlock = sliceBalanced(allSentences, 0.90, 1.0, 5);

  const kwA = keywords[0] ? keywords[0][0].toUpperCase() + keywords[0].slice(1) : 'Primary Mechanism';
  const kwB = keywords[1] ? keywords[1][0].toUpperCase() + keywords[1].slice(1) : 'System Dynamics';
  const kwC = keywords[2] ? keywords[2][0].toUpperCase() + keywords[2].slice(1) : 'Applied Evidence';

  const id = `pdf-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const summary =
    introBlock.slice(0, 2).join(' ') ||
    `Extracted ${wordCount.toLocaleString()} words across ${pageCount} page(s) in ${category}.`;

  const stages: LectureStage[] = [
    {
      id: 'st-1',
      stepLabel: 'STEP 01 · OVERVIEW',
      title: `1. Scope & Thesis: ${baseTitle}`,
      kind: 'start',
      shortSubtitle: 'Document framing & goals',
      lectureBody:
        introBlock.length > 0
          ? [introBlock.slice(0, 2).join(' '), introBlock.slice(2, 4).join(' ')].filter(Boolean)
          : [summary],
      subSections: [
        {
          heading: 'Document Scope & Domain Context',
          content: `Extracted from ${file.name} (${pageCount} page${pageCount === 1 ? '' : 's'}, ~${wordCount.toLocaleString()} words) and classified under ${category}.`
        }
      ],
      keyPoints: [
        `Source document: ${file.name} (${pageCount} page${pageCount === 1 ? '' : 's'}, ~${wordCount.toLocaleString()} words).`,
        `Assigned category: ${category}.`,
        `Dominant extracted terms: ${keywords.slice(0, 6).join(', ')}.`
      ],
      keyTerms: keywords.slice(0, 2).map((kw) => ({
        term: kw[0].toUpperCase() + kw.slice(1),
        definition: `High-frequency core concept extracted from "${baseTitle}".`
      })),
      visualFigure: {
        title: `Figure 1.1 · Document Architecture of ${baseTitle}`,
        caption: `Extracted macro structure spanning ${pageCount} page(s) in ${category}.`,
        kind: 'layered_stack',
        labels: ['Document Thesis', kwA, kwB, 'Conclusions & Impact'],
        metricNote: `${pageCount}p · ${wordCount.toLocaleString()} words`
      },
      videos: [
        {
          title: `${baseTitle} — Video Lectures & Explainers`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${baseTitle} ${kwA} lecture explained`),
          summary: `Curated YouTube lecture search grounded in this PDF's title and primary concepts.`
        }
      ],
      nextIds: ['st-2']
    },
    {
      id: 'st-2',
      stepLabel: 'STEP 02 · FOUNDATIONS',
      title: `2. Foundational Concepts & ${kwA}`,
      kind: 'concept',
      shortSubtitle: 'Core definitions from document',
      lectureBody:
        conceptBlock.length > 0
          ? [conceptBlock.slice(0, 2).join(' '), conceptBlock.slice(2, 4).join(' ')].filter(Boolean)
          : [`Core definitions and background premises establishing ${kwA.toLowerCase()} in ${baseTitle}.`],
      subSections: [
        {
          heading: 'Extracted Conceptual Grounding',
          content: conceptBlock[0] ?? `Lays down the terminology and baseline models surrounding ${kwA.toLowerCase()}.`
        }
      ],
      keyPoints: makeBullets(conceptBlock, [`Establishes the foundational vocabulary around ${kwA.toLowerCase()}.`]),
      keyTerms: keywords.slice(2, 4).map((kw) => ({
        term: kw[0].toUpperCase() + kw.slice(1),
        definition: `Supporting technical concept recurring in the foundational sections of the PDF.`
      })),
      visualFigure: {
        title: `Figure 2.1 · Concept Network around ${kwA}`,
        caption: `Primary concepts extracted from the early pages of ${file.name}.`,
        kind: 'network_topology',
        labels: [kwA, kwB, kwC, category.split(' ')[0]],
        metricNote: 'Extracted Concept Map'
      },
      videos: [
        {
          title: `${kwA} & ${kwB} — Foundations Lecture`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${kwA} ${kwB} fundamentals lecture`),
          summary: `Video lectures expanding on ${kwA.toLowerCase()} and ${kwB.toLowerCase()}.`
        }
      ],
      nextIds: ['st-3']
    },
    {
      id: 'st-3',
      stepLabel: 'STEP 03 · FRAMEWORK',
      title: `3. Central Framework & ${kwB}`,
      kind: 'decision',
      shortSubtitle: 'Core model & branching axes',
      lectureBody:
        coreBlock.length > 0
          ? [coreBlock.slice(0, 2).join(' '), coreBlock.slice(2, 4).join(' ')].filter(Boolean)
          : [`Central methodological framework linking ${kwA.toLowerCase()} and ${kwB.toLowerCase()}.`],
      subSections: [
        {
          heading: 'Analytical Split',
          content: `From this central framework, the document branches into two complementary lines of analysis: ${kwB} mechanics (Branch A) and ${kwC} findings (Branch B).`
        }
      ],
      keyPoints: makeBullets(coreBlock, [`Splits the analysis into two parallel dimensions: ${kwB} and ${kwC}.`]),
      keyTerms: [],
      visualFigure: {
        title: `Figure 3.1 · Framework Tradeoff Axis`,
        caption: `Core tension balancing ${kwB} and ${kwC} across the document's methodology.`,
        kind: 'tradeoff_curve',
        labels: [kwB, kwC, 'Balanced Design', 'Limit'],
        metricNote: 'Core Framework'
      },
      videos: [
        {
          title: `${baseTitle}: ${kwB} Framework Explained`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${baseTitle} ${kwB} framework explained`),
          summary: `External YouTube lectures diving deeper into the central framework.`
        }
      ],
      nextIds: ['st-4a', 'st-4b']
    },
    {
      id: 'st-4a',
      stepLabel: 'BRANCH A',
      title: `4A. ${kwB} Mechanics`,
      kind: 'branch_a',
      shortSubtitle: 'First analytical pathway',
      lectureBody:
        branchABlock.length > 0
          ? [branchABlock.slice(0, 2).join(' '), branchABlock.slice(2, 4).join(' ')].filter(Boolean)
          : [`Detailed breakdown of ${kwB.toLowerCase()} mechanisms extracted from the middle chapters.`],
      subSections: [],
      keyPoints: makeBullets(branchABlock, [`Examines internal behavior and rules governing ${kwB.toLowerCase()}.`]),
      keyTerms: [],
      visualFigure: {
        title: `Figure 4A · ${kwB} Operational Stack`,
        caption: `Layered breakdown of ${kwB.toLowerCase()} mechanisms extracted from the PDF.`,
        kind: 'layered_stack',
        labels: ['Input State', kwB, 'Control Rule', 'Verified Output'],
        metricNote: 'Branch A Mechanics'
      },
      videos: [
        {
          title: `${kwB} Mechanics — Deep Dive Videos`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${kwB} ${category} mechanics explained`),
          summary: `Targeted YouTube tutorials on ${kwB.toLowerCase()}.`
        }
      ],
      nextIds: ['st-5']
    },
    {
      id: 'st-4b',
      stepLabel: 'BRANCH B',
      title: `4B. ${kwC} & Findings`,
      kind: 'branch_b',
      shortSubtitle: 'Second analytical pathway',
      lectureBody:
        branchBBlock.length > 0
          ? [branchBBlock.slice(0, 2).join(' '), branchBBlock.slice(2, 4).join(' ')].filter(Boolean)
          : [`Applied evidence, outcomes, and extensions connected to ${kwC.toLowerCase()}.`],
      subSections: [],
      keyPoints: makeBullets(branchBBlock, [`Connects ${kwC.toLowerCase()} findings back to the central framework.`]),
      keyTerms: [],
      visualFigure: {
        title: `Figure 4B · ${kwC} Scaling & Evidence`,
        caption: `Progressive outcomes and evidence tiers surfaced in the document.`,
        kind: 'scaling_chart',
        labels: ['Baseline', kwA, kwC, 'Full Impact'],
        metricNote: 'Branch B Findings'
      },
      videos: [
        {
          title: `${kwC} Case Studies & Applications`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${kwC} ${baseTitle} applications`),
          summary: `YouTube lectures exploring applied outcomes around ${kwC.toLowerCase()}.`
        }
      ],
      nextIds: ['st-5']
    },
    {
      id: 'st-5',
      stepLabel: 'STEP 05 · CONSTRAINTS',
      title: '5. Constraints, Limits & Edge Cases',
      kind: 'synthesis',
      shortSubtitle: 'Boundaries & critical caveats',
      lectureBody:
        riskBlock.length > 0
          ? [riskBlock.slice(0, 2).join(' '), riskBlock.slice(2, 4).join(' ')].filter(Boolean)
          : [`Key boundaries, assumptions, and open constraints surfaced in the latter sections of ${baseTitle}.`],
      subSections: [],
      keyPoints: makeBullets(riskBlock, [`Highlights operational constraints and scope limits noted in the PDF.`]),
      keyTerms: [],
      visualFigure: {
        title: 'Figure 5.1 · Boundary Limits & Risk Threshold',
        caption: 'Operating envelope separating stable regimes from document-identified constraints.',
        kind: 'tradeoff_curve',
        labels: ['Reliability', 'Complexity', 'Safe Margin', 'Limit'],
        metricNote: 'Constraint Analysis'
      },
      videos: [
        {
          title: `${baseTitle} — Challenges & Limitations`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${baseTitle} challenges limitations`),
          summary: `Video discussions covering limitations and open problems.`
        }
      ],
      nextIds: ['st-6']
    },
    {
      id: 'st-6',
      stepLabel: 'STEP 06 · SYNTHESIS',
      title: '6. Conclusions & Integrated Takeaway',
      kind: 'feedback',
      shortSubtitle: 'Closing synthesis & loop',
      lectureBody:
        conclusionBlock.length > 0
          ? [conclusionBlock.slice(0, 3).join(' '), conclusionBlock.slice(3, 5).join(' ')].filter(Boolean)
          : [`Final synthesis integrating ${keywords.slice(0, 4).join(', ')} back into the document's core framework.`],
      subSections: [],
      keyPoints: makeBullets(conclusionBlock, [`Synthesizes all ${pageCount} parsed pages into a single reviewable loop.`]),
      keyTerms: [],
      visualFigure: {
        title: `Figure 6.1 · Integrated Synthesis Loop`,
        caption: `Closing the study cycle across all ${pageCount} extracted page(s).`,
        kind: 'lifecycle_cycle',
        labels: ['Core Thesis', kwA, kwB, 'Renewal & Review'],
        metricNote: 'Complete Synthesis'
      },
      videos: [
        {
          title: `${baseTitle} — Complete Summary & Review`,
          channel: 'YouTube Search',
          duration: 'Videos',
          youtubeUrl: buildYoutubeSearchUrl(`${baseTitle} summary lecture`),
          summary: `Full video summaries for final review of ${baseTitle}.`
        }
      ],
      nextIds: ['st-2']
    }
  ];

  const estimatedMinutes = Math.max(4, Math.min(25, Math.round(wordCount / 220)));

  return {
    id,
    fileName: file.name,
    title: baseTitle,
    category,
    pageCount,
    wordCount,
    uploadedAt: new Date().toISOString().slice(0, 10),
    keywords,
    summary,
    lecture: {
      topicId: id,
      topicName: baseTitle,
      category,
      estimatedMinutes,
      learningObjective: `Structured flowchart lecture extracted directly from "${file.name}" (${pageCount} page${pageCount === 1 ? '' : 's'}, ${wordCount.toLocaleString()} words).`,
      stages
    },
    pageSnippets: pages.slice(0, 16).map((p) => ({
      pageNumber: p.pageNumber,
      excerpt: p.text.length > 340 ? `${p.text.slice(0, 337)}…` : p.text
    }))
  };
}
