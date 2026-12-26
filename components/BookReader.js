'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { getVoicePreference, getLanguagePreference, pickBestVoice } from '../lib/kalviVoice';
import { getVolumePreference } from '../lib/kalviVoiceVolume';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Heart,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Settings,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const READER_BACKGROUNDS = {
  paper: { label: 'Natural Paper', bg: '#FFF9EB', ink: '#202820' },
  white: { label: 'Crisp White', bg: '#FFFFFF', ink: '#111827' },
  sepia: { label: 'Warm Sepia', bg: '#F4ECD8', ink: '#433422' },
  dark: { label: 'Midnight Black', bg: '#181A1B', ink: '#E5E7EB' },
  sage: { label: 'Sage Tint', bg: '#EEF3EF', ink: '#202820' },
};

function PageThumbnail({ pdfDoc, pageNum, isActive, isBookmarked, onSelect }) {
  const canvasRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (isActive && btnRef.current) {
      btnRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isActive]);

  useEffect(() => {
    let cancelled = false;
    async function renderThumb() {
      if (!pdfDoc || !canvasRef.current) return;
      try {
        const p = await pdfDoc.getPage(pageNum);
        if (cancelled) return;
        const viewport = p.getViewport({ scale: 0.24 });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await p.render({ canvasContext: ctx, viewport }).promise;
      } catch { }
    }
    renderThumb();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => onSelect(pageNum)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        padding: '8px',
        borderRadius: '10px',
        border: isActive ? '2px solid #102F25' : '1px solid rgba(16,47,37,0.12)',
        background: isActive ? '#EEF3EF' : '#FFFFFF',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      {isBookmarked && (
        <span aria-label="Bookmarked" style={{ position: 'absolute', top: '6px', right: '6px', color: '#B99A59' }}>
          <Bookmark size={12} fill="#B99A59" />
        </span>
      )}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          maxWidth: '110px',
          height: 'auto',
          borderRadius: '4px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          background: '#FFF9EB',
        }}
      />
      <span style={{ fontSize: '0.75rem', fontWeight: isActive ? 700 : 500, color: '#202820' }}>{pageNum}</span>
    </button>
  );
}

export default function BookReader({ book }) {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(book.pages || 1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [mode, setMode] = useState('book'); // 'book' | 'focus' | 'study'
  const [spread, setSpread] = useState('double'); // 'single' | 'double'
  const [pageDims, setPageDims] = useState({ width: 460, height: 640, isLandscape: false });
  const [zoom, setZoom] = useState(1);
  const [fitWidth, setFitWidth] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [paperBg, setPaperBg] = useState('paper');
  const [leftOpen, setLeftOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('pages');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pageText, setPageText] = useState('');
  const [showStudyAnswer, setShowStudyAnswer] = useState(true);
  const [selectText, setSelectText] = useState(false);

  const flipContainerRef = useRef(null);
  const pageFlipRef = useRef(null);
  const pageCanvasesRef = useRef({});
  const pageTextLayersRef = useRef({});
  const renderedPagesRef = useRef(new Set());
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const compactStage = stageSize.width > 0 && stageSize.width < 620;
  const useSinglePage = spread === 'single' || pageDims.isLandscape || compactStage;
  const spreadPages = useSinglePage ? 1 : 2;
  const pageRatio = pageDims.width / pageDims.height;
  // Reserve the arrow gutters, scroll padding, and hardcover thickness.
  const availableWidth = Math.max(1, stageSize.width - (compactStage ? 36 : 124));
  const availableHeight = Math.max(1, stageSize.height - (compactStage ? 84 : 36));
  const fitPageWidth = Math.min(availableWidth / spreadPages, availableHeight * pageRatio);
  const bookWidth = Math.max(1, Math.floor(
    (fitWidth ? availableWidth : fitPageWidth * spreadPages) * zoom
  ));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      setStageSize((old) => old.width === width && old.height === height ? old : { width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.innerWidth < 900) {
      setSpread('single');
      setLeftOpen(false);
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReducedMotion(true);

    try {
      const savedPage = Number(localStorage.getItem(`kalvi-progress-${book.id}`));
      if (savedPage >= 1) setPage(savedPage);
      setBookmarks(JSON.parse(localStorage.getItem(`kalvi-book-bookmarks-${book.id}`) || '[]'));
      setFavorites(JSON.parse(localStorage.getItem('kalvi-book-favorites') || '[]'));
      setNotes(JSON.parse(localStorage.getItem(`kalvi-book-notes-${book.id}`) || '[]'));
      const savedBg = localStorage.getItem('kalvi-reader-bg');
      if (savedBg && READER_BACKGROUNDS[savedBg]) setPaperBg(savedBg);
    } catch { }
  }, [book.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`kalvi-progress-${book.id}`, String(page));
      const recent = JSON.parse(localStorage.getItem('kalvi-recent-books') || '[]').filter((id) => id !== book.id);
      localStorage.setItem('kalvi-recent-books', JSON.stringify([book.id, ...recent].slice(0, 6)));
    } catch { }
  }, [book.id, page]);

  // Load PDF.js legacy build + matching local worker & inspect natural page dimensions
  useEffect(() => {
    let cancelled = false;
    let loadedDoc = null;
    async function loadPdf() {
      setLoading(true);
      setError('');
      renderedPagesRef.current.clear();
      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const doc = await pdfjs.getDocument({ url: book.pdfUrl, cMapPacked: true }).promise;
        loadedDoc = doc;
        const firstPage = await doc.getPage(1);
        const vp = firstPage.getViewport({ scale: 1 });
        const isLandscape = vp.width > vp.height;

        if (!cancelled) {
          setPageDims({ width: vp.width, height: vp.height, isLandscape });
          if (isLandscape) setSpread('single');
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setPage((p) => Math.min(p, doc.numPages));
          setLoading(false);
        }
      } catch (err) {
        console.error('[KALVI Reader] PDF load error:', err);
        if (!cancelled) {
          setError(err?.message || 'Failed to initialize PDF rendering engine.');
          setLoading(false);
        }
      }
    }
    loadPdf();
    return () => {
      cancelled = true;
      loadedDoc?.destroy?.();
    };
  }, [book.pdfUrl, retryCount]);

  // Render a specific PDF page into its PageFlip canvas
  const renderFlipPage = useCallback(
    async (pageNum) => {
      if (!pdfDoc || pageNum < 1 || pageNum > numPages) return;
      if (renderedPagesRef.current.has(pageNum)) return;
      const canvas = pageCanvasesRef.current[pageNum];
      if (!canvas) return;
      renderedPagesRef.current.add(pageNum);
      try {
        const pdfPage = await pdfDoc.getPage(pageNum);
        if (pageCanvasesRef.current[pageNum] !== canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const targetWidth = pageDims.isLandscape ? 1000 : 800;
        const baseVp = pdfPage.getViewport({ scale: 1 });
        const scale = (targetWidth / baseVp.width) * dpr;
        const viewport = pdfPage.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await pdfPage.render({ canvasContext: ctx, viewport }).promise;

        const textLayerEl = pageTextLayersRef.current[pageNum];
        if (textLayerEl) {
          textLayerEl.replaceChildren();
          const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
          const textContent = await pdfPage.getTextContent();
          const cssScale = textLayerEl.clientWidth ? textLayerEl.clientWidth / baseVp.width : 1;
          const textVp = pdfPage.getViewport({ scale: cssScale || 1 });
          textLayerEl.style.setProperty('--scale-factor', String(textVp.scale));
          const tl = new pdfjs.TextLayer({
            textContentSource: textContent,
            container: textLayerEl,
            viewport: textVp,
          });
          await tl.render();
        }
      } catch {
        if (pageCanvasesRef.current[pageNum] === canvas) renderedPagesRef.current.delete(pageNum);
      }
    },
    [pdfDoc, numPages, pageDims.isLandscape]
  );

  // Initialize StPageFlip when pdfDoc is ready in book/focus mode
  useEffect(() => {
    if (!pdfDoc || mode === 'study' || !flipContainerRef.current) return;

    let pf = null;
    let host = null;
    let observer = null;
    let resizeFrame = 0;
    let cancelled = false;

    async function initFlip() {
      const { PageFlip } = await import('page-flip');
      if (cancelled || !flipContainerRef.current) return;

      const aspect = pageDims.height / pageDims.width;
      const baseW = pageDims.isLandscape ? 900 : 600;
      const baseH = Math.round(baseW * aspect);

      // StPageFlip moves and destroys its DOM nodes. Keep them separate from React's host.
      host = document.createElement('div');
      host.className = 'kalvi-fit-flip';
      flipContainerRef.current.replaceChildren(host);
      renderedPagesRef.current.clear();
      pageCanvasesRef.current = {};
      pageTextLayersRef.current = {};
      const pageElements = Array.from({ length: numPages }, (_, i) => {
        const element = document.createElement('div');
        element.className = 'kalvi-flip-page';
        Object.assign(element.style, {
          position: 'relative',
          background: 'var(--kalvi-reader-paper)',
          boxShadow: 'inset 0 0 24px rgba(0,0,0,0.05)',
          padding: '0',
        });
        const canvas = document.createElement('canvas');
        Object.assign(canvas.style, { width: '100%', height: '100%', objectFit: 'contain', display: 'block', position: 'relative', zIndex: '1' });
        pageCanvasesRef.current[i + 1] = canvas;
        element.appendChild(canvas);

        if (book.watermark !== false) {
          const wm = document.createElement('div');
          wm.setAttribute('aria-hidden', 'true');
          Object.assign(wm.style, {
            position: 'absolute',
            inset: '0',
            display: 'grid',
            placeItems: 'center',
            pointerEvents: 'none',
            zIndex: '2',
            overflow: 'hidden',
          });
          wm.innerHTML = '<div style="transform:rotate(-28deg);text-align:center;opacity:0.07;color:#102F25;font-weight:300;letter-spacing:0.18em;"><div style="font-size:2rem;line-height:1.1">KALVI</div><div style="font-size:0.68rem;letter-spacing:0.22em;margin-top:4px">LEARN • EXPLORE • GROW</div></div>';
          element.appendChild(wm);
        }

        const tlDiv = document.createElement('div');
        tlDiv.className = 'kalvi-pdf-text-layer';
        tlDiv.addEventListener('pointerdown', (ev) => {
          if (tlDiv.dataset.selectMode === 'true') ev.stopPropagation();
        });
        tlDiv.addEventListener('mousedown', (ev) => {
          if (tlDiv.dataset.selectMode === 'true') ev.stopPropagation();
        });
        pageTextLayersRef.current[i + 1] = tlDiv;
        element.appendChild(tlDiv);

        host.appendChild(element);
        return element;
      });

      pf = new PageFlip(host, {
        width: baseW,
        height: baseH,
        size: 'stretch',
        // A high portrait threshold forces single-page layout when requested.
        // The scoped CSS below overrides the library's host min-width.
        minWidth: useSinglePage ? 16000 : 1,
        maxWidth: useSinglePage ? 16000 : 2400,
        minHeight: 1,
        maxHeight: 12000,
        maxShadowOpacity: 0.45,
        showCover: false,
        usePortrait: useSinglePage,
        mobileScrollSupport: true,
        flippingTime: reducedMotion ? 1 : 600,
        startPage: Math.max(0, page - 1),
      });

      pf.loadFromHTML(pageElements);
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
          if (!cancelled) pf.update();
        });
      });
      observer.observe(flipContainerRef.current);

      pf.on('flip', (e) => {
        const newPage = (e.data || 0) + 1;
        setPage(newPage);
      });

      pageFlipRef.current = pf;

      // Pre-render current and nearby pages
      for (let p = Math.max(1, page - 2); p <= Math.min(numPages, page + 3); p++) {
        renderFlipPage(p);
      }
    }

    initFlip();

    return () => {
      cancelled = true;
      observer?.disconnect();
      cancelAnimationFrame(resizeFrame);
      try {
        pf?.destroy?.();
      } catch { }
      host?.remove();
      pageCanvasesRef.current = {};
      renderedPagesRef.current.clear();
      pageFlipRef.current = null;
    };
  }, [pdfDoc, mode, useSinglePage, pageDims, reducedMotion, numPages]);

  // Lazy render nearby pages whenever page changes + extract text for Study/Read Aloud
  useEffect(() => {
    if (!pdfDoc) return;
    for (let p = Math.max(1, page - 2); p <= Math.min(numPages, page + 3); p++) {
      renderFlipPage(p);
    }
    pdfDoc
      .getPage(page)
      .then(async (p) => {
        const content = await p.getTextContent();
        setPageText(content.items.map((i) => i.str).join(' '));
      })
      .catch(() => { });
  }, [pdfDoc, page, numPages, renderFlipPage]);

  const goPage = useCallback(
    (targetPage) => {
      const clamped = Math.max(1, Math.min(numPages, targetPage));
      if (pageFlipRef.current && mode !== 'study') {
        try {
          pageFlipRef.current.flip(clamped - 1);
          return;
        } catch { }
      }
      setPage(clamped);
    },
    [numPages, mode]
  );

  const flipNext = useCallback(() => {
    if (pageFlipRef.current && mode !== 'study') {
      pageFlipRef.current.flipNext();
    } else {
      goPage(page + 1);
    }
  }, [mode, goPage, page]);

  const flipPrev = useCallback(() => {
    if (pageFlipRef.current && mode !== 'study') {
      pageFlipRef.current.flipPrev();
    } else {
      goPage(page - 1);
    }
  }, [mode, goPage, page]);

  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') flipNext();
      if (e.key === 'ArrowLeft') flipPrev();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipNext, flipPrev]);

  function toggleBookmark() {
    const next = bookmarks.includes(page) ? bookmarks.filter((p) => p !== page) : [...bookmarks, page].sort((a, b) => a - b);
    setBookmarks(next);
    try { localStorage.setItem(`kalvi-book-bookmarks-${book.id}`, JSON.stringify(next)); } catch { }
  }

  function toggleFavorite() {
    const next = favorites.includes(book.id) ? favorites.filter((id) => id !== book.id) : [...favorites, book.id];
    setFavorites(next);
    try { localStorage.setItem('kalvi-book-favorites', JSON.stringify(next)); } catch { }
  }

  function addNote() {
    if (!noteInput.trim()) return;
    const next = [{ id: Date.now(), page, text: noteInput.trim() }, ...notes];
    setNotes(next);
    setNoteInput('');
    try { localStorage.setItem(`kalvi-book-notes-${book.id}`, JSON.stringify(next)); } catch { }
  }

  function deleteNote(id) {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    try { localStorage.setItem(`kalvi-book-notes-${book.id}`, JSON.stringify(next)); } catch { }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!pdfDoc || !searchQuery.trim()) return;
    const q = searchQuery.toLowerCase();
    const hits = [];
    for (let i = 1; i <= numPages; i++) {
      const p = await pdfDoc.getPage(i);
      const tc = await p.getTextContent();
      const txt = tc.items.map((it) => it.str).join(' ');
      if (txt.toLowerCase().includes(q)) {
        hits.push({ page: i, snippet: txt.slice(0, 110) + '…' });
      }
    }
    setSearchResults(hits);
  }

  function toggleReadAloud() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = pageText || `Page ${page} of ${book.title}`;
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices() || [];
    const langPref = getLanguagePreference();
    const targetLang = langPref === 'auto' ? (/[\u0B80-\u0BFF]/.test(text) ? 'ta' : 'en') : langPref;
    const { voice } = pickBestVoice(voices, targetLang, getVoicePreference());
    if (voice) utter.voice = voice;
    utter.lang = targetLang === 'ta' ? 'ta-IN' : 'en-IN';
    utter.volume = getVolumePreference();
    utter.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }


  const activePaper = READER_BACKGROUNDS[paperBg] || READER_BACKGROUNDS.paper;

  return (
    <div ref={containerRef} style={{ height: '100dvh', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#E8EFE9', color: '#202820' }}>
      <style>{'.kalvi-fit-flip{min-width:0!important;min-height:0!important;max-width:none!important;}'}</style>
      {mode !== 'focus' && (
        <header
          style={{
            minHeight: '64px',
            flexShrink: 0,
            background: '#102F25',
            color: '#F8F4E8',
            padding: '10px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            borderBottom: '1px solid rgba(185,154,89,0.28)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#A8BBA2', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}>
              <ArrowLeft size={16} /> Digital Library
            </Link>
            <span style={{ opacity: 0.35 }}>/</span>
            <strong style={{ fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</strong>
            <span style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: '999px', background: '#1F4938', color: '#F8F4E8', border: '1px solid rgba(185,154,89,0.35)' }}>
              {numPages} Pages
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="chip" onClick={() => setMode(mode === 'book' ? 'study' : 'book')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={14} /> {mode === 'study' ? 'Book Mode' : 'Smart Study'}
            </button>
            <button type="button" className="chip" onClick={toggleFavorite} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Heart size={14} fill={favorites.includes(book.id) ? '#B99A59' : 'none'} /> {favorites.includes(book.id) ? 'Favorited' : 'Favorite'}
            </button>
            <button type="button" className="chip" onClick={toggleBookmark} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Bookmark size={14} fill={bookmarks.includes(page) ? '#B99A59' : 'none'} /> {bookmarks.includes(page) ? 'Bookmarked' : 'Bookmark'}
            </button>
            <a href={book.pdfUrl} download className="chip" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Download size={14} /> Download
            </a>
          </div>
        </header>
      )}

      <div style={{ flex: 1, minHeight: 0, display: 'flex', position: 'relative', overflow: 'hidden', padding: '12px', gap: '12px', minWidth: 0 }}>
        {mode !== 'focus' && leftOpen && (
          <aside
            style={{
              width: '216px',
              flexShrink: 0,
              background: '#F8F4E8',
              borderRadius: '14px',
              border: '1px solid rgba(16,47,37,0.12)',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              maxHeight: '100%',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', gap: '4px' }}>
              {['pages', 'bookmarks', 'notes'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLeftTab(t)}
                  style={{
                    flex: 1,
                    padding: '6px 4px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    background: leftTab === t ? '#102F25' : 'transparent',
                    color: leftTab === t ? '#F8F4E8' : '#202820',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {leftTab === 'pages' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                  <PageThumbnail key={p} pdfDoc={pdfDoc} pageNum={p} isActive={page === p} isBookmarked={bookmarks.includes(p)} onSelect={goPage} />
                ))}
              </div>
            )}

            {leftTab === 'bookmarks' && (
              <div style={{ display: 'grid', gap: '6px' }}>
                {bookmarks.length === 0 ? (
                  <p style={{ fontSize: '0.82rem', color: '#68746A' }}>No bookmarks yet.</p>
                ) : (
                  bookmarks.map((b) => (
                    <button key={b} type="button" className="chip" onClick={() => goPage(b)} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Bookmark size={13} fill="#B99A59" /> Page {b}
                    </button>
                  ))
                )}
              </div>
            )}

            {leftTab === 'notes' && (
              <div style={{ display: 'grid', gap: '8px' }}>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={`Note for page ${page}…`}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid rgba(16,47,37,0.2)', fontSize: '0.82rem', background: '#FFFFFF' }}
                />
                <button type="button" className="primary" onClick={addNote} style={{ padding: '6px 10px', fontSize: '0.82rem' }}>
                  Save Note
                </button>
                {notes.map((n) => (
                  <div key={n.id} style={{ padding: '8px', background: '#FFFFFF', borderRadius: '8px', fontSize: '0.8rem', border: '1px solid rgba(0,0,0,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <strong onClick={() => goPage(n.page)} style={{ cursor: 'pointer', color: '#102F25' }}>Page {n.page}</strong>
                      <button type="button" onClick={() => deleteNote(n.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c94a4a' }}>×</button>
                    </div>
                    <p>{n.text}</p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* Center StPageFlip Open Book */}
        <main ref={stageRef} style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <button
            type="button"
            aria-label="Previous page"
            onClick={flipPrev}
            disabled={page <= 1}
            style={{
              position: 'absolute',
              left: '6px',
              bottom: compactStage ? '4px' : undefined,
              zIndex: 20,
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(185,154,89,0.4)',
              background: '#102F25',
              color: '#F8F4E8',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              opacity: page <= 1 ? 0.35 : 0.92,
            }}
          >
            <ChevronLeft size={20} />
          </button>

          {loading ? (
            <div style={{ padding: '48px', background: activePaper.bg, borderRadius: '14px', boxShadow: '0 20px 50px rgba(0,0,0,0.12)', fontWeight: 500 }}>
              Loading {book.title}…
            </div>
          ) : error ? (
            <div style={{ padding: '32px', background: '#FFF9EB', borderRadius: '14px', maxWidth: '480px', textAlign: 'center', border: '1px solid rgba(185,154,89,0.4)', boxShadow: '0 16px 40px rgba(0,0,0,0.12)' }}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#102F25' }}>{book.title}</h2>
              <p style={{ color: '#c94a4a', fontSize: '0.9rem', marginBottom: '16px' }}>{error}</p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="primary" onClick={() => setRetryCount((c) => c + 1)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <RotateCcw size={15} /> Retry
                </button>
                <a href={book.pdfUrl} target="_blank" rel="noreferrer" className="chip" style={{ textDecoration: 'none' }}>
                  Open Original PDF ↗
                </a>
              </div>
            </div>
          ) : mode === 'study' ? (
            <div style={{ width: '100%', maxWidth: '820px', background: activePaper.bg, color: activePaper.ink, borderRadius: '14px', padding: '32px', boxShadow: '0 18px 44px rgba(0,0,0,0.12)', maxHeight: 'calc(100dvh - 170px)', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span className="eyebrow">SMART STUDY MODE · PAGE {page}</span>
                <button type="button" className="chip" onClick={() => setShowStudyAnswer((s) => !s)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {showStudyAnswer ? <EyeOff size={14} /> : <Eye size={14} />} {showStudyAnswer ? 'Hide Answers' : 'Show Answers'}
                </button>
              </div>
              <p style={{ lineHeight: 1.85, fontSize: '1.02rem', whiteSpace: 'pre-wrap' }}>
                {pageText || 'No selectable text extracted on this page. Switch to Book Mode to view the original page.'}
              </p>
            </div>
          ) : (
            <div style={{
              position: 'absolute', inset: compactStage ? '0 0 48px' : '0 44px', padding: '8px',
              overflow: 'auto', display: 'flex', overscrollBehavior: 'contain',
            }}>
              <div
                style={{
                  background: '#2E2118',
                  padding: '8px',
                  borderRadius: '12px',
                  border: '1px solid rgba(185,154,89,0.45)',
                  boxShadow: '0 10px 22px rgba(16,47,37,0.20)',
                  width: bookWidth,
                  boxSizing: 'content-box',
                  flexShrink: 0,
                  margin: 'auto',
                  '--kalvi-reader-paper': activePaper.bg,
                }}
                data-select-text={selectText ? 'true' : 'false'}
              >
                <div ref={flipContainerRef} style={{ width: '100%' }} />
              </div>
            </div>
          )}

          <button
            type="button"
            aria-label="Next page"
            onClick={flipNext}
            disabled={page >= numPages}
            style={{
              position: 'absolute',
              right: '6px',
              bottom: compactStage ? '4px' : undefined,
              zIndex: 20,
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(185,154,89,0.4)',
              background: '#102F25',
              color: '#F8F4E8',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              opacity: page >= numPages ? 0.35 : 0.92,
            }}
          >
            <ChevronRight size={20} />
          </button>
        </main>

        <aside
          style={{
            width: '52px',
            flexShrink: 0,
            background: '#102F25',
            color: '#F8F4E8',
            borderRadius: '14px',
            padding: '12px 6px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
            alignSelf: 'center',
            border: '1px solid rgba(185,154,89,0.3)',
          }}
        >
          <button type="button" title="Search inside book" aria-label="Search inside book" onClick={() => setSearchOpen((s) => !s)} style={{ background: 'none', border: 'none', color: '#F8F4E8', cursor: 'pointer' }}><Search size={18} /></button>
          <button type="button" title="Bookmark page" aria-label="Bookmark page" onClick={toggleBookmark} style={{ background: 'none', border: 'none', color: bookmarks.includes(page) ? '#B99A59' : '#F8F4E8', cursor: 'pointer' }}><Bookmark size={18} fill={bookmarks.includes(page) ? '#B99A59' : 'none'} /></button>
          <button type="button" title="Read aloud" aria-label="Read aloud" onClick={toggleReadAloud} style={{ background: 'none', border: 'none', color: '#F8F4E8', cursor: 'pointer' }}>{speaking ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
          <button type="button" title="Focus mode" aria-label="Focus mode" onClick={() => setMode(mode === 'focus' ? 'book' : 'focus')} style={{ background: 'none', border: 'none', color: mode === 'focus' ? '#B99A59' : '#F8F4E8', cursor: 'pointer' }}><BookOpen size={18} /></button>
          <button type="button" title="Fullscreen" aria-label="Fullscreen" onClick={toggleFullscreen} style={{ background: 'none', border: 'none', color: '#F8F4E8', cursor: 'pointer' }}><Maximize2 size={18} /></button>
          <button type="button" title="Reader settings" aria-label="Reader settings" onClick={() => setSettingsOpen((s) => !s)} style={{ background: 'none', border: 'none', color: '#F8F4E8', cursor: 'pointer' }}><Settings size={18} /></button>
        </aside>

        {searchOpen && (
          <div style={{ position: 'absolute', right: '80px', top: '24px', width: '300px', background: '#FFFFFF', padding: '14px', borderRadius: '12px', boxShadow: '0 12px 32px rgba(0,0,0,0.18)', zIndex: 30 }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search text…" style={{ flex: 1, padding: '6px 10px', borderRadius: '8px', border: '1px solid #ccc' }} />
              <button type="submit" className="primary" style={{ padding: '6px 10px' }}>Go</button>
            </form>
            <div style={{ maxHeight: '220px', overflowY: 'auto', display: 'grid', gap: '6px' }}>
              {searchResults.map((r) => (
                <button key={r.page} type="button" onClick={() => { goPage(r.page); setSearchOpen(false); }} style={{ textAlign: 'left', padding: '6px', borderRadius: '6px', border: '1px solid #eee', background: '#fafafa', cursor: 'pointer', fontSize: '0.8rem' }}>
                  <strong>Page {r.page}</strong>: {r.snippet}
                </button>
              ))}
            </div>
          </div>
        )}

        {settingsOpen && (
          <div style={{ position: 'absolute', right: '80px', bottom: '24px', width: '260px', background: '#FFFFFF', padding: '16px', borderRadius: '12px', boxShadow: '0 12px 32px rgba(0,0,0,0.18)', zIndex: 30, display: 'grid', gap: '12px' }}>
            <strong style={{ fontSize: '0.9rem' }}>Reading Appearance</strong>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {Object.entries(READER_BACKGROUNDS).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setPaperBg(k); try { localStorage.setItem('kalvi-reader-bg', k); } catch { } }}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: paperBg === k ? '2px solid #102F25' : '1px solid #ccc',
                    background: v.bg,
                    color: v.ink,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
              <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
              Reduced motion
            </label>
          </div>
        )}
      </div>

      <footer
        style={{
          minHeight: '60px',
          flexShrink: 0,
          margin: 0,
          borderRadius: 0,
          background: '#102F25',
          color: '#F8F4E8',
          padding: '10px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          borderTop: '1px solid rgba(185,154,89,0.28)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button type="button" className="chip" onClick={() => setLeftOpen((o) => !o)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            {leftOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
            {leftOpen ? 'Hide Panel' : 'Pages'}
          </button>
          <button
            type="button"
            className={selectText ? 'active-chip' : 'chip'}
            onClick={() => {
              const next = !selectText;
              setSelectText(next);
              Object.values(pageTextLayersRef.current).forEach((el) => {
                if (el) el.dataset.selectMode = String(next);
              });
            }}
          >
            {selectText ? 'Select Text: ON' : 'Select Text: OFF'}
          </button>
          <span style={{ fontSize: '0.88rem' }}>Page {page} of {numPages}</span>
        </div>



        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" className="chip" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}><ZoomOut size={14} /></button>
          <span style={{ fontSize: '0.84rem' }}>{Math.round(zoom * 100)}%</span>
          <button type="button" className="chip" onClick={() => { setFitWidth((f) => !f); setZoom(1); }}>
            {fitWidth ? 'Fit Page' : 'Fit Width'}
          </button>
          <button type="button" className="chip" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}><ZoomIn size={14} /></button>
          {!pageDims.isLandscape && (
            <button type="button" className="chip" onClick={() => setSpread((s) => (s === 'double' ? 'single' : 'double'))}>
              {spread === 'double' ? 'Single Page' : 'Double Page'}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
