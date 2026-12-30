import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileText,
  FolderOpen,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Workflow,
  X
} from 'lucide-react';
import {
  extractPdfToFlowchartLecture,
  PDF_CATEGORIES,
  type PdfLectureRecord
} from '../engine/pdfLectureExtractor';
import { FlowchartLecture } from './FlowchartLecture';

interface PdfStudioModalProps {
  isOpen: boolean;
  records: PdfLectureRecord[];
  onClose: () => void;
  onAddRecord: (record: PdfLectureRecord) => void;
  onDeleteRecord: (id: string) => void;
  onPromoteToUniverse: (record: PdfLectureRecord) => void;
}

export const PdfStudioModal: React.FC<PdfStudioModalProps> = ({
  isOpen,
  records,
  onClose,
  onAddRecord,
  onDeleteRecord,
  onPromoteToUniverse
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string>('Auto-Detect');
  const [customCategory, setCustomCategory] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(records[0]?.id ?? null);
  const [viewMode, setViewMode] = useState<'lecture' | 'pages'>('lecture');
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const allCategories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const r of records) set.add(r.category);
    return Array.from(set);
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filterCategory === 'All') return records;
    return records.filter((r) => r.category === filterCategory);
  }, [records, filterCategory]);

  const activeRecord = useMemo(() => {
    if (selectedId) {
      const match = records.find((r) => r.id === selectedId);
      if (match) return match;
    }
    return filteredRecords[0] ?? records[0] ?? null;
  }, [records, filteredRecords, selectedId]);

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMsg('Please upload a valid .pdf document.');
      return;
    }
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const resolvedCategory =
        uploadCategory === 'Custom'
          ? customCategory.trim() || undefined
          : uploadCategory === 'Auto-Detect'
            ? undefined
            : uploadCategory;
      const record = await extractPdfToFlowchartLecture(file, resolvedCategory);
      onAddRecord(record);
      setSelectedId(record.id);
      setFilterCategory('All');
      setViewMode('lecture');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to extract text from PDF.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="PDF Knowledge Studio">
      <div className="pdf-studio-modal">
        <div className="detail-topbar">
          <div className="detail-breadcrumb">
            <FileText size={16} className="accent-cyan" />
            <strong className="pdf-studio-brand">PDF Research Studio</strong>
            <span className="sep">·</span>
            <span>Upload categorized PDFs to extract &amp; study flowchart lectures</span>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close PDF Research Studio">
            <X size={18} />
          </button>
        </div>

        <div className="pdf-studio-layout">
          {/* Left Rail: Categorized Upload + Library */}
          <aside className="pdf-sidebar">
            <div className="pdf-upload-card">
              <div className="pdf-cat-row">
                <label className="pdf-cat-label">
                  Category
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                  >
                    <option value="Auto-Detect">Auto-Detect from PDF</option>
                    {PDF_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="Custom">Custom Category…</option>
                  </select>
                </label>
                {uploadCategory === 'Custom' && (
                  <input
                    type="text"
                    className="pdf-custom-cat-input"
                    placeholder="Enter category name..."
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                  />
                )}
              </div>

              <div
                className={`pdf-dropzone ${isDragging ? 'dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  hidden
                  onChange={handleFileChange}
                />
                {isParsing ? (
                  <>
                    <Loader2 size={22} className="accent-cyan spin" />
                    <strong>Extracting &amp; organizing PDF…</strong>
                    <span>Building interactive flowchart lecture</span>
                  </>
                ) : (
                  <>
                    <Upload size={20} className="accent-cyan" />
                    <strong>Upload PDF Document</strong>
                    <span>Click or drop a .pdf file (parsed locally)</span>
                  </>
                )}
              </div>

              {errorMsg && (
                <div className="pdf-error">
                  <AlertCircle size={14} />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            <div className="pdf-library-head">
              <FolderOpen size={13} className="accent-violet" />
              <span>Categorized PDF Library ({records.length})</span>
            </div>

            {allCategories.length > 1 && (
              <div className="pdf-filter-pills">
                {allCategories.map((cat) => (
                  <button
                    key={cat}
                    className={`pdf-filter-pill ${filterCategory === cat ? 'active' : ''}`}
                    onClick={() => setFilterCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="pdf-list">
              {filteredRecords.length === 0 ? (
                <p className="empty-hint">
                  No PDFs uploaded in this category yet. Upload a lecture, paper, or textbook chapter to generate a structured flowchart study deck.
                </p>
              ) : (
                filteredRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className={`pdf-item ${activeRecord?.id === rec.id ? 'active' : ''}`}
                  >
                    <button
                      className="pdf-item-main"
                      onClick={() => setSelectedId(rec.id)}
                    >
                      <FileText size={14} className="accent-blue" />
                      <div className="pdf-item-copy">
                        <strong>{rec.title}</strong>
                        <span>
                          {rec.category} · {rec.pageCount}p · {rec.wordCount.toLocaleString()}w
                        </span>
                      </div>
                    </button>
                    <button
                      className="pdf-del-btn"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Remove ${rec.title}`}
                      title="Delete from library"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* Right Workspace: Extracted Flowchart Lecture or Source Page Excerpts */}
          <main className="pdf-workspace">
            {!activeRecord ? (
              <div className="pdf-empty-stage">
                <Workflow size={34} className="accent-cyan" />
                <h3>Upload a PDF to Synthesize a Flowchart Lecture</h3>
                <p>
                  Choose a category on the left (or let ASTRALIS auto-detect it), drop in any research paper or study PDF, and the engine will extract, organize, and map it into an interactive 7-stage flowchart lecture.
                </p>
              </div>
            ) : (
              <>
                <div className="pdf-workspace-head">
                  <div>
                    <div className="pdf-meta-badges">
                      <span className="category-chip primary">{activeRecord.category}</span>
                      <span className="pdf-stat-pill">{activeRecord.pageCount} pages</span>
                      <span className="pdf-stat-pill">{activeRecord.wordCount.toLocaleString()} words</span>
                    </div>
                    <h2>{activeRecord.title}</h2>
                  </div>

                  <div className="pdf-workspace-actions">
                    <div className="detail-mode-tabs">
                      <button
                        className={viewMode === 'lecture' ? 'active' : ''}
                        onClick={() => setViewMode('lecture')}
                      >
                        <Workflow size={13} /> Flowchart Lecture
                      </button>
                      <button
                        className={viewMode === 'pages' ? 'active' : ''}
                        onClick={() => setViewMode('pages')}
                      >
                        <BookOpen size={13} /> Extracted Pages
                      </button>
                    </div>
                    <button
                      className="btn-primary small"
                      onClick={() => onPromoteToUniverse(activeRecord)}
                      title="Add this PDF topic directly into the Knowledge Universe"
                    >
                      <Sparkles size={13} /> Add to Universe
                    </button>
                  </div>
                </div>

                {viewMode === 'lecture' ? (
                  <FlowchartLecture
                    customLecture={activeRecord.lecture}
                    accentColor="#38bdf8"
                  />
                ) : (
                  <div className="pdf-pages-grid">
                    {activeRecord.pageSnippets.map((pg) => (
                      <div key={pg.pageNumber} className="pdf-page-card">
                        <span className="pdf-page-num">Page {pg.pageNumber}</span>
                        <p>{pg.excerpt}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
