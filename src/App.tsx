import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddTopicModal } from './components/AddTopicModal';
import { ContextPanel } from './components/ContextPanel';
import { DetailModal } from './components/DetailModal';
import { NavigationHud, type DockTab } from './components/NavigationHud';
import { UniverseCanvas, type UniverseCanvasHandle } from './components/UniverseCanvas';
import type { PdfLectureRecord } from './engine/pdfLectureExtractor';
import { useUniverseStore } from './state/useUniverseStore';
import type { AddTopicInput, CelestialNode, LodTelemetry } from './types/universe';

const PdfStudioModal = lazy(() =>
  import('./components/PdfStudioModal').then((m) => ({ default: m.PdfStudioModal }))
);

function preferredScaleForNode(node: CelestialNode): number {
  switch (node.type) {
    case 'galaxy':
      return 0.46;
    case 'solar_system':
      return 1.08;
    case 'star':
      return 1.12;
    case 'planet':
      return 1.65;
    case 'moon':
      return 2.3;
  }
}

export const App: React.FC = () => {
  const {
    nodes,
    edges,
    nodeMap,
    config,
    updateConfig,
    savedIds,
    toggleSaved,
    history,
    recordHistory,
    collapsedIds,
    toggleCollapse,
    getRelatedNodes,
    getChildCount,
    addResearchedTopic
  } = useUniverseStore();

  const canvasRef = useRef<UniverseCanvasHandle | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeGalaxyId, setActiveGalaxyId] = useState<string | null>(null);
  const [detailNodeId, setDetailNodeId] = useState<string | null>(null);
  const [activeDock, setActiveDock] = useState<DockTab>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPdfStudio, setShowPdfStudio] = useState(false);
  const [pdfRecords, setPdfRecords] = useState<PdfLectureRecord[]>(() => {
    try {
      const raw = localStorage.getItem('astralis_pdf_library_v1');
      return raw ? (JSON.parse(raw) as PdfLectureRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('astralis_pdf_library_v1', JSON.stringify(pdfRecords.slice(0, 12)));
    } catch {
      // ignore storage quota errors
    }
  }, [pdfRecords]);
  const [telemetry, setTelemetry] = useState<LodTelemetry>({
    fps: 60,
    totalNodes: nodes.length,
    visibleNodes: 40,
    lodTier: 'MACRO',
    scale: 0.24
  });

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;
  const detailNode = detailNodeId ? nodeMap.get(detailNodeId) ?? null : null;

  const selectedRelated = useMemo(
    () => (selectedNode ? getRelatedNodes(selectedNode.id) : []),
    [selectedNode, getRelatedNodes]
  );

  const selectedOrderedChildren = useMemo(() => {
    if (!selectedNode) return [];
    return nodes
      .filter((n) => n.parentId === selectedNode.id)
      .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
  }, [selectedNode, nodes]);

  const detailRelated = useMemo(
    () => (detailNode ? getRelatedNodes(detailNode.id) : []),
    [detailNode, getRelatedNodes]
  );

  const highlightedNodeIds = useMemo(() => {
    const set = new Set<string>();
    if (selectedNode) {
      set.add(selectedNode.id);
      for (const r of selectedRelated) set.add(r.node.id);
    }
    return set;
  }, [selectedNode, selectedRelated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3600);
  }, []);

  const handleFocusNode = useCallback(
    (node: CelestialNode) => {
      setSelectedNodeId(node.id);
      setActiveGalaxyId(node.galaxyId);
      recordHistory(node, 'explored');
      // If focusing a child whose parent is collapsed, expand its ancestor chain automatically
      let pId = node.parentId;
      while (pId) {
        if (collapsedIds.has(pId)) toggleCollapse(pId);
        pId = nodeMap.get(pId)?.parentId ?? null;
      }
      canvasRef.current?.flyTo(node.x, node.y, preferredScaleForNode(node));
    },
    [recordHistory, collapsedIds, toggleCollapse, nodeMap]
  );

  const handleSelectCanvasNode = useCallback(
    (node: CelestialNode | null) => {
      if (!node) {
        setSelectedNodeId(null);
        return;
      }
      setSelectedNodeId(node.id);
      setActiveGalaxyId(node.galaxyId);
      recordHistory(node, 'explored');
    },
    [recordHistory]
  );

  const handleDoubleClickNode = useCallback(
    (node: CelestialNode) => {
      handleFocusNode(node);
    },
    [handleFocusNode]
  );

  const handleFocusGalaxy = useCallback(
    (galaxy: CelestialNode) => {
      setActiveGalaxyId(galaxy.id);
      setSelectedNodeId(galaxy.id);
      recordHistory(galaxy, 'explored');
      canvasRef.current?.flyTo(galaxy.x, galaxy.y, 0.44);
    },
    [recordHistory]
  );

  const handleResetOverview = useCallback(() => {
    setActiveGalaxyId(null);
    setSelectedNodeId(null);
    canvasRef.current?.resetView();
  }, []);

  const handleAddTopic = useCallback(
    (input: AddTopicInput) => {
      const result = addResearchedTopic(input);
      if (result.status === 'created') {
        showToast(
          `Ignited "${result.node.name}" with ${result.newEdgesCount} cosmic connection(s).`
        );
      }
      return result;
    },
    [addResearchedTopic, showToast]
  );

  const handlePromotePdfToUniverse = useCallback(
    (record: PdfLectureRecord) => {
      const result = addResearchedTopic({
        name: record.title,
        summary: record.summary,
        tags: record.keywords
      });
      setShowPdfStudio(false);
      handleFocusNode(result.node);
      if (result.status === 'created') {
        showToast(
          `Added "${record.title}" from PDF with ${result.newEdgesCount} auto-correlated link(s).`
        );
      } else {
        showToast(`Located existing topic "${result.node.name}" in the universe.`);
      }
    },
    [addResearchedTopic, handleFocusNode, showToast]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') {
        if (detailNodeId) setDetailNodeId(null);
        else if (showPdfStudio) setShowPdfStudio(false);
        else if (showAddModal) setShowAddModal(false);
        else if (selectedNodeId) setSelectedNodeId(null);
        else if (activeDock) setActiveDock(null);
      } else if (e.key.toLowerCase() === 'r' || e.key === '0') {
        handleResetOverview();
      } else if (e.key === '+' || e.key === '=') {
        canvasRef.current?.zoomBy(1.28);
      } else if (e.key === '-') {
        canvasRef.current?.zoomBy(1 / 1.28);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailNodeId, showPdfStudio, showAddModal, selectedNodeId, activeDock, handleResetOverview]);

  const secondaryGalaxies = useMemo(() => {
    if (!selectedNode?.secondaryGalaxyIds) return [];
    return selectedNode.secondaryGalaxyIds
      .map((id) => nodeMap.get(id))
      .filter((n): n is CelestialNode => Boolean(n));
  }, [selectedNode, nodeMap]);

  const detailSecondaryGalaxies = useMemo(() => {
    if (!detailNode?.secondaryGalaxyIds) return [];
    return detailNode.secondaryGalaxyIds
      .map((id) => nodeMap.get(id))
      .filter((n): n is CelestialNode => Boolean(n));
  }, [detailNode, nodeMap]);

  return (
    <div className="universe-shell">
      <UniverseCanvas
        ref={canvasRef}
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        highlightedNodeIds={highlightedNodeIds}
        collapsedIds={collapsedIds}
        config={config}
        onSelectNode={handleSelectCanvasNode}
        onDoubleClickNode={handleDoubleClickNode}
        onTelemetry={setTelemetry}
      />

      <NavigationHud
        nodes={nodes}
        nodeMap={nodeMap}
        activeGalaxyId={activeGalaxyId}
        savedIds={savedIds}
        history={history}
        config={config}
        telemetry={telemetry}
        activeDock={activeDock}
        onSetDock={setActiveDock}
        onSelectNode={handleFocusNode}
        onFocusGalaxy={handleFocusGalaxy}
        onResetOverview={handleResetOverview}
        onZoomIn={() => canvasRef.current?.zoomBy(1.32)}
        onZoomOut={() => canvasRef.current?.zoomBy(1 / 1.32)}
        onOpenAddTopic={() => setShowAddModal(true)}
        onOpenPdfStudio={() => setShowPdfStudio(true)}
        pdfCount={pdfRecords.length}
        onUpdateConfig={updateConfig}
      />

      <ContextPanel
        node={selectedNode}
        related={selectedRelated}
        orderedChildren={selectedOrderedChildren}
        secondaryGalaxies={secondaryGalaxies}
        isSaved={selectedNode ? savedIds.includes(selectedNode.id) : false}
        isCollapsed={selectedNode ? collapsedIds.has(selectedNode.id) : false}
        childCount={selectedNode ? getChildCount(selectedNode.id) : 0}
        onClose={() => setSelectedNodeId(null)}
        onToggleSave={toggleSaved}
        onToggleCollapse={toggleCollapse}
        onFocusNode={handleFocusNode}
        onOpenDetail={(n) => setDetailNodeId(n.id)}
      />

      <DetailModal
        node={detailNode}
        related={detailRelated}
        secondaryGalaxies={detailSecondaryGalaxies}
        isSaved={detailNode ? savedIds.includes(detailNode.id) : false}
        onClose={() => setDetailNodeId(null)}
        onToggleSave={toggleSaved}
        onNavigateNode={handleFocusNode}
      />

      <AddTopicModal
        isOpen={showAddModal}
        nodes={nodes}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddTopic}
        onFocusNode={handleFocusNode}
      />

      {showPdfStudio && (
        <Suspense fallback={<div className="modal-backdrop"><div className="cosmic-toast">Loading PDF Research Studio…</div></div>}>
          <PdfStudioModal
            isOpen={showPdfStudio}
            records={pdfRecords}
            onClose={() => setShowPdfStudio(false)}
            onAddRecord={(rec) => setPdfRecords((prev) => [rec, ...prev])}
            onDeleteRecord={(id) => setPdfRecords((prev) => prev.filter((r) => r.id !== id))}
            onPromoteToUniverse={handlePromotePdfToUniverse}
          />
        </Suspense>
      )}

      {toast && (
        <div className="cosmic-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
