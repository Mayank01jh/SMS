import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as fabric from 'fabric';
import { jsPDF } from 'jspdf';
import { api, getCurrentRole } from '../../lib/api';
import { convertPdfToImages } from '../../lib/pdfHelper';
import ExportModal from './ExportModal';
import SubmissionModal from '../StudentWorkspace/SubmissionModal';
import './DocumentStudio.css';

// Preset styles and handwriting personas
const HANDWRITING_FONTS = [
  { name: 'Caveat (Casual Natural)', value: "'Caveat', cursive", isHandwriting: true },
  { name: 'Kalam (Felt Pen Sharp)', value: "'Kalam', cursive", isHandwriting: true },
  { name: 'Patrick Hand (Neat Print)', value: "'Patrick Hand', cursive", isHandwriting: true },
  { name: 'Shadows Into Light (Fine Needle)', value: "'Shadows Into Light', cursive", isHandwriting: true },
  { name: 'Dancing Script (Fluid Script)', value: "'Dancing Script', cursive", isHandwriting: true },
  { name: 'Indie Flower (Whimsical)', value: "'Indie Flower', cursive", isHandwriting: true },
  { name: 'Inter (Editorial Sans)', value: "'Inter', sans-serif", isHandwriting: false },
  { name: 'Roboto (Technical Clean)', value: "'Roboto', sans-serif", isHandwriting: false },
  { name: 'Fira Code (Calculations / Math)', value: "'Fira Code', monospace", isHandwriting: false }
];

const INK_PALETTE = [
  { name: 'Ink Blue', color: '#1E3A8A' },
  { name: 'Ballpoint', color: '#2563EB' },
  { name: 'Deep Slate', color: '#0F172A' },
  { name: 'Graphite', color: '#374151' },
  { name: 'Crimson', color: '#DC2626' },
  { name: 'Forest Green', color: '#059669' }
];

const MATH_SYMBOLS = ['Δ', 'π', 'θ', 'ω', 'ω₀', 'λ', 'μ', 'σ', '∫', '∑', '√', '±', '≈', '≠', '≤', '≥', '→', '∴', '∂', '∇', '∞', '½'];

export default function DocumentStudio({ initialDoc, assignmentContext, onBack, onNavigate }) {
  const canvasElRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const containerRef = useRef(null);

  // Project state
  const [projectId, setProjectId] = useState(initialDoc?.id || `proj_${Date.now()}`);
  const [projectTitle, setProjectTitle] = useState(initialDoc?.title || assignmentContext?.title || 'PHYS-210 Harmonic Worksheet - Draft');
  const [assignmentId, setAssignmentId] = useState(initialDoc?.assignment_id || assignmentContext?.assignmentId || null);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'unsaved'

  // Multi-page state
  const [pages, setPages] = useState(initialDoc?.pages || [
    {
      id: 'page_1',
      page_number: 1,
      width: 794, // Standard A4 at 96 DPI
      height: 1123,
      background_type: 'worksheet',
      background_asset_url: assignmentContext?.attachmentUrl || '/assets/sample-worksheet.png',
      background_locked: true,
      text_layers: [
        {
          id: 'layer_1',
          content: 'k = 42.5 N/m, using Δx = 0.12m → F = -kx = -5.10 N',
          font_family: "'Caveat', cursive",
          font_size: 26,
          color: '#1E3A8A',
          letter_spacing: 0,
          word_spacing: 2,
          line_height: 1.4,
          alignment: 'left',
          opacity: 0.95,
          rotation: 1.2,
          x_pos: 180,
          y_pos: 240,
          width: 480,
          height: 50,
          z_index: 1,
          is_handwriting_style: true
        },
        {
          id: 'layer_2',
          content: '∴ Natural angular frequency ω₀ = √(k/m) = 9.72 rad/s',
          font_family: "'Patrick Hand', cursive",
          font_size: 22,
          color: '#374151',
          letter_spacing: 0.5,
          word_spacing: 2,
          line_height: 1.4,
          alignment: 'left',
          opacity: 0.90,
          rotation: -0.8,
          x_pos: 180,
          y_pos: 340,
          width: 460,
          height: 48,
          z_index: 2,
          is_handwriting_style: true
        }
      ]
    }
  ]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  // Canvas Viewport Controls
  const [zoom, setZoom] = useState(1);
  const [isPanMode, setIsPanMode] = useState(false);
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'handwriting' | 'layout' | 'doc'

  // Active Selected Object State
  const [selectedObject, setSelectedObject] = useState(null);
  const [textProps, setTextProps] = useState({
    text: '',
    fontFamily: "'Caveat', cursive",
    fontSize: 24,
    fill: '#1E3A8A',
    charSpacing: 0,
    lineHeight: 1.4,
    textAlign: 'left',
    opacity: 0.95,
    angle: 0,
    left: 100,
    top: 100,
    width: 300,
    fontWeight: 'normal',
    fontStyle: 'normal',
    underline: false
  });

  // Modals state
  const [showExportModal, setShowExportModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [activeAssignmentForSubmit, setActiveAssignmentForSubmit] = useState(null);

  // Undo / Redo history
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const isUndoRedoAction = useRef(false);

  // -------------------------------------------------------------
  // INITIALIZE / RE-HYDRATE CANVAS FOR CURRENT PAGE
  // -------------------------------------------------------------
  useEffect(() => {
    if (!canvasElRef.current) return;

    const currentPage = pages[currentPageIndex] || pages[0];
    const canvasWidth = currentPage.width || 794;
    const canvasHeight = currentPage.height || 1123;

    // Dispose existing fabric canvas if present
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.dispose();
    }

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: canvasWidth,
      height: canvasHeight,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
      selection: true
    });

    fabricCanvasRef.current = canvas;

    // Load Background Image or Patina
    loadPageBackground(canvas, currentPage);

    // Load Text Layers
    if (currentPage.text_layers && currentPage.text_layers.length > 0) {
      currentPage.text_layers.forEach(layer => {
        addTextToCanvas(canvas, layer, false);
      });
      canvas.renderAll();
    }

    // Canvas Selection Listeners
    canvas.on('selection:created', (e) => handleObjectSelected(e.selected[0]));
    canvas.on('selection:updated', (e) => handleObjectSelected(e.selected[0]));
    canvas.on('selection:cleared', () => {
      setSelectedObject(null);
    });

    canvas.on('object:modified', () => {
      syncSelectedProps();
      saveCurrentPageState();
      recordHistoryState();
    });

    canvas.on('object:moving', () => syncSelectedProps());
    canvas.on('object:scaling', () => syncSelectedProps());
    canvas.on('object:rotating', () => syncSelectedProps());

    // Record initial history state
    recordHistoryState();

    return () => {
      canvas.dispose();
      fabricCanvasRef.current = null;
    };
  }, [currentPageIndex]);

  // Handle Pan Mode dragging
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    let isDragging = false;
    let lastPosX = 0;
    let lastPosY = 0;

    const onMouseDown = (opt) => {
      if (isPanMode) {
        const evt = opt.e;
        isDragging = true;
        lastPosX = evt.clientX;
        lastPosY = evt.clientY;
        canvas.selection = false;
      }
    };

    const onMouseMove = (opt) => {
      if (isDragging && isPanMode) {
        const e = opt.e;
        const vpt = canvas.viewportTransform;
        vpt[4] += e.clientX - lastPosX;
        vpt[5] += e.clientY - lastPosY;
        canvas.requestRenderAll();
        lastPosX = e.clientX;
        lastPosY = e.clientY;
      }
    };

    const onMouseUp = () => {
      isDragging = false;
      if (!isPanMode) canvas.selection = true;
    };

    canvas.on('mouse:down', onMouseDown);
    canvas.on('mouse:move', onMouseMove);
    canvas.on('mouse:up', onMouseUp);

    return () => {
      canvas.off('mouse:down', onMouseDown);
      canvas.off('mouse:move', onMouseMove);
      canvas.off('mouse:up', onMouseUp);
    };
  }, [isPanMode]);

  // Load Background Helper
  const loadPageBackground = (canvas, page) => {
    if (page.background_asset_url) {
      const imgEl = new window.Image();
      imgEl.crossOrigin = 'anonymous';
      imgEl.src = page.background_asset_url;
      imgEl.onload = () => {
        const fImg = new fabric.FabricImage(imgEl, {
          selectable: !page.background_locked,
          evented: !page.background_locked,
          originX: 'left',
          originY: 'top',
          scaleX: canvas.width / imgEl.width,
          scaleY: canvas.height / imgEl.height
        });
        canvas.backgroundImage = fImg;
        canvas.renderAll();
      };
      imgEl.onerror = () => {
        // Fallback default pattern paper
        createDefaultPaperBackground(canvas);
      };
    } else {
      createDefaultPaperBackground(canvas);
    }
  };

  const createDefaultPaperBackground = (canvas) => {
    const rect = new fabric.Rect({
      left: 0,
      top: 0,
      width: canvas.width,
      height: canvas.height,
      fill: '#ffffff',
      selectable: false,
      evented: false
    });
    canvas.add(rect);
    canvas.sendObjectToBack(rect);
    canvas.renderAll();
  };

  // Add Text helper
  const addTextToCanvas = (canvas, layer, select = true) => {
    const textbox = new fabric.Textbox(layer.content || 'Click to edit text', {
      left: layer.x_pos || 100,
      top: layer.y_pos || 100,
      width: layer.width || 320,
      fontSize: layer.font_size || 24,
      fontFamily: layer.font_family || "'Caveat', cursive",
      fill: layer.color || '#1E3A8A',
      charSpacing: (layer.letter_spacing || 0) * 100, // Fabric uses 1/1000 of em
      lineHeight: layer.line_height || 1.4,
      textAlign: layer.alignment || 'left',
      opacity: layer.opacity !== undefined ? layer.opacity : 0.95,
      angle: layer.rotation || 0,
      cursorColor: '#ea1e1c',
      transparentCorners: false,
      cornerColor: '#ea1e1c',
      cornerStrokeColor: '#ffffff',
      borderColor: '#ea1e1c',
      cornerSize: 8,
      padding: 6
    });

    textbox.id = layer.id || `layer_${Date.now()}`;
    canvas.add(textbox);
    if (select) {
      canvas.setActiveObject(textbox);
      handleObjectSelected(textbox);
    }
    canvas.renderAll();
    return textbox;
  };

  const handleObjectSelected = (obj) => {
    if (!obj || obj.type !== 'textbox') {
      setSelectedObject(null);
      return;
    }
    setSelectedObject(obj);
    setTextProps({
      text: obj.text || '',
      fontFamily: obj.fontFamily || "'Caveat', cursive",
      fontSize: obj.fontSize || 24,
      fill: obj.fill || '#1E3A8A',
      charSpacing: (obj.charSpacing || 0) / 100,
      lineHeight: obj.lineHeight || 1.4,
      textAlign: obj.textAlign || 'left',
      opacity: obj.opacity !== undefined ? obj.opacity : 1,
      angle: parseFloat((obj.angle || 0).toFixed(1)),
      left: Math.round(obj.left || 0),
      top: Math.round(obj.top || 0),
      width: Math.round(obj.width * (obj.scaleX || 1)),
      fontWeight: obj.fontWeight || 'normal',
      fontStyle: obj.fontStyle || 'normal',
      underline: !!obj.underline
    });
  };

  const syncSelectedProps = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (obj && obj.type === 'textbox') {
      setTextProps(prev => ({
        ...prev,
        text: obj.text,
        left: Math.round(obj.left),
        top: Math.round(obj.top),
        width: Math.round(obj.width * (obj.scaleX || 1)),
        angle: parseFloat((obj.angle || 0).toFixed(1)),
        opacity: parseFloat((obj.opacity || 1).toFixed(2))
      }));
    }
  };

  // -------------------------------------------------------------
  // UPDATE TEXT LAYER ATTRIBUTES
  // -------------------------------------------------------------
  const updateActiveText = (prop, value) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (!obj || obj.type !== 'textbox') return;

    if (prop === 'text') {
      obj.set('text', value);
    } else if (prop === 'fontFamily') {
      obj.set('fontFamily', value);
    } else if (prop === 'fontSize') {
      obj.set('fontSize', Number(value));
    } else if (prop === 'fill') {
      obj.set('fill', value);
    } else if (prop === 'charSpacing') {
      obj.set('charSpacing', Number(value) * 100);
    } else if (prop === 'lineHeight') {
      obj.set('lineHeight', Number(value));
    } else if (prop === 'textAlign') {
      obj.set('textAlign', value);
    } else if (prop === 'opacity') {
      obj.set('opacity', Number(value) / 100);
    } else if (prop === 'angle') {
      obj.set('angle', Number(value));
    } else if (prop === 'left') {
      obj.set('left', Number(value));
    } else if (prop === 'top') {
      obj.set('top', Number(value));
    } else if (prop === 'width') {
      obj.set('width', Number(value));
      obj.set('scaleX', 1);
    } else if (prop === 'fontWeight') {
      obj.set('fontWeight', value);
    } else if (prop === 'fontStyle') {
      obj.set('fontStyle', value);
    } else if (prop === 'underline') {
      obj.set('underline', value);
    }

    setTextProps(prev => ({ ...prev, [prop]: value }));
    canvas.renderAll();
    saveCurrentPageState();
    triggerAutosave();
  };

  // Insert Math Symbol Helper
  const handleInsertSymbol = (symbol) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (!obj || obj.type !== 'textbox') return;

    const newText = (obj.text || '') + ' ' + symbol;
    obj.set('text', newText);
    setTextProps(prev => ({ ...prev, text: newText }));
    canvas.renderAll();
    saveCurrentPageState();
    triggerAutosave();
  };

  // Add New Text Box
  const handleAddTextBox = (isHandwriting = false) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const defaultFont = isHandwriting ? "'Caveat', cursive" : "'Inter', sans-serif";
    const defaultColor = isHandwriting ? '#1E3A8A' : '#191c1e';
    const defaultText = isHandwriting ? 'Handwritten calculation or note' : 'Click to enter digital text';

    const layer = {
      id: `layer_${Date.now()}`,
      content: defaultText,
      font_family: defaultFont,
      font_size: isHandwriting ? 26 : 18,
      color: defaultColor,
      letter_spacing: 0,
      word_spacing: 2,
      line_height: 1.4,
      alignment: 'left',
      opacity: 0.95,
      rotation: isHandwriting ? 1.0 : 0,
      x_pos: 150 + Math.random() * 50,
      y_pos: 200 + Math.random() * 50,
      width: 340,
      is_handwriting_style: isHandwriting
    };

    addTextToCanvas(canvas, layer, true);
    saveCurrentPageState();
    recordHistoryState();
    triggerAutosave();
  };

  // Layer Ordering Operations
  const handleBringForward = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    canvas.bringObjectForward(selectedObject);
    canvas.renderAll();
    saveCurrentPageState();
  };

  const handleSendBackward = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    canvas.sendObjectBackwards(selectedObject);
    canvas.renderAll();
    saveCurrentPageState();
  };

  const handleBringToFront = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    canvas.bringObjectToFront(selectedObject);
    canvas.renderAll();
    saveCurrentPageState();
  };

  const handleSendToBack = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    canvas.sendObjectToBack(selectedObject);
    canvas.renderAll();
    saveCurrentPageState();
  };

  // Duplicate Layer
  const handleDuplicate = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    selectedObject.clone().then((cloned) => {
      cloned.set({
        left: selectedObject.left + 20,
        top: selectedObject.top + 20,
        evented: true
      });
      cloned.id = `layer_${Date.now()}`;
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.renderAll();
      saveCurrentPageState();
      recordHistoryState();
    });
  };

  // Delete Layer
  const handleDelete = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !selectedObject) return;
    canvas.remove(selectedObject);
    setSelectedObject(null);
    canvas.renderAll();
    saveCurrentPageState();
    recordHistoryState();
    triggerAutosave();
  };

  // Lock / Unlock Background Layer
  const toggleBackgroundLock = () => {
    const currentPage = pages[currentPageIndex];
    if (!currentPage) return;
    const newLocked = !currentPage.background_locked;
    const updatedPages = [...pages];
    updatedPages[currentPageIndex].background_locked = newLocked;
    setPages(updatedPages);

    const canvas = fabricCanvasRef.current;
    if (canvas && canvas.backgroundImage) {
      canvas.backgroundImage.selectable = !newLocked;
      canvas.backgroundImage.evented = !newLocked;
      canvas.renderAll();
    }
  };

  // -------------------------------------------------------------
  // UNDO / REDO HISTORY
  // -------------------------------------------------------------
  const recordHistoryState = () => {
    if (isUndoRedoAction.current) return;
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const jsonState = canvas.toJSON(['id']);
    undoStackRef.current.push(jsonState);
    if (undoStackRef.current.length > 20) undoStackRef.current.shift();
    redoStackRef.current = []; // Clear redo stack on new action
  };

  const handleUndo = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || undoStackRef.current.length <= 1) return;

    isUndoRedoAction.current = true;
    const currentState = undoStackRef.current.pop();
    redoStackRef.current.push(currentState);
    const prevState = undoStackRef.current[undoStackRef.current.length - 1];

    canvas.loadFromJSON(prevState).then(() => {
      canvas.renderAll();
      isUndoRedoAction.current = false;
      saveCurrentPageState();
    });
  };

  const handleRedo = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || redoStackRef.current.length === 0) return;

    isUndoRedoAction.current = true;
    const nextState = redoStackRef.current.pop();
    undoStackRef.current.push(nextState);

    canvas.loadFromJSON(nextState).then(() => {
      canvas.renderAll();
      isUndoRedoAction.current = false;
      saveCurrentPageState();
    });
  };

  // -------------------------------------------------------------
  // MULTI-PAGE MANAGEMENT
  // -------------------------------------------------------------
  const saveCurrentPageState = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const layers = [];
    canvas.getObjects().forEach((obj, idx) => {
      if (obj.type === 'textbox') {
        layers.push({
          id: obj.id || `layer_${idx}`,
          content: obj.text,
          font_family: obj.fontFamily,
          font_size: obj.fontSize,
          color: obj.fill,
          letter_spacing: (obj.charSpacing || 0) / 100,
          line_height: obj.lineHeight || 1.4,
          alignment: obj.textAlign || 'left',
          opacity: obj.opacity !== undefined ? obj.opacity : 1,
          rotation: obj.angle || 0,
          x_pos: obj.left,
          y_pos: obj.top,
          width: obj.width * (obj.scaleX || 1),
          height: obj.height * (obj.scaleY || 1),
          z_index: idx
        });
      }
    });

    setPages(prev => {
      const copy = [...prev];
      if (copy[currentPageIndex]) {
        copy[currentPageIndex].text_layers = layers;
      }
      return copy;
    });
  };

  const handleSwitchPage = (index) => {
    saveCurrentPageState();
    setCurrentPageIndex(index);
    setZoom(1);
    setSelectedObject(null);
  };

  const handleAddBlankPage = () => {
    saveCurrentPageState();
    const newPageNum = pages.length + 1;
    const newPage = {
      id: `page_${Date.now()}`,
      page_number: newPageNum,
      width: 794,
      height: 1123,
      background_type: 'blank',
      background_asset_url: '',
      background_locked: true,
      text_layers: []
    };
    setPages(prev => [...prev, newPage]);
    setCurrentPageIndex(pages.length);
    triggerAutosave();
  };

  const handleRemovePage = () => {
    if (pages.length <= 1) return;
    const updated = pages.filter((_, idx) => idx !== currentPageIndex);
    setPages(updated);
    setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
    triggerAutosave();
  };

  // -------------------------------------------------------------
  // FILE UPLOAD SYSTEM (JPG, JPEG, PNG, MULTI-PAGE PDF)
  // -------------------------------------------------------------
  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate MIME Type & Size (<25MB)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      alert('Invalid file format. Supported formats: JPG, JPEG, PNG, PDF.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      alert('File size exceeds the 25MB limit.');
      return;
    }

    setSaveStatus('saving');

    try {
      if (file.type === 'application/pdf') {
        // Multi-page PDF extraction with pdfjs-dist
        const extractedPages = await convertPdfToImages(file, 2.0);
        if (extractedPages && extractedPages.length > 0) {
          const newDocPages = extractedPages.map((pg, idx) => ({
            id: `page_${Date.now()}_${idx}`,
            page_number: idx + 1,
            width: pg.width || 794,
            height: pg.height || 1123,
            background_type: 'pdf_page',
            background_asset_url: pg.dataUrl,
            background_locked: true,
            text_layers: []
          }));
          setPages(newDocPages);
          setCurrentPageIndex(0);
          setProjectTitle(file.name.replace(/\.[^/.]+$/, ''));
          setSaveStatus('saved');
          triggerAutosave();
        }
      } else {
        // Single Image Upload (JPG/PNG)
        const uploadRes = await api.uploadFile(file);
        const imgUrl = uploadRes.url;

        // Load image to get true aspect ratio
        const img = new window.Image();
        img.src = imgUrl;
        img.onload = () => {
          const updatedPages = [...pages];
          updatedPages[currentPageIndex] = {
            ...updatedPages[currentPageIndex],
            background_asset_url: imgUrl,
            background_type: 'image',
            width: 794,
            height: Math.round(794 * (img.height / img.width))
          };
          setPages(updatedPages);
          setSaveStatus('saved');

          // Reload canvas background
          if (fabricCanvasRef.current) {
            loadPageBackground(fabricCanvasRef.current, updatedPages[currentPageIndex]);
          }
          triggerAutosave();
        };
      }
    } catch (err) {
      alert(`File processing error: ${err.message}`);
      setSaveStatus('saved');
    }
  };

  // -------------------------------------------------------------
  // DRAFT AUTO-SAVE & MANUAL PERSISTENCE
  // -------------------------------------------------------------
  const autosaveTimeoutRef = useRef(null);

  const triggerAutosave = () => {
    setSaveStatus('saving');
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);

    autosaveTimeoutRef.current = setTimeout(async () => {
      await performSaveProject();
    }, 1200); // 1.2s debounce
  };

  const performSaveProject = async () => {
    saveCurrentPageState();
    try {
      await api.saveDocumentProject({
        id: projectId,
        title: projectTitle,
        assignment_id: assignmentId,
        pages,
        export_settings: { pageSize: 'A4', orientation: 'portrait', margins: 'normal', dpi: 300 }
      });
      setSaveStatus('saved');
    } catch (err) {
      console.error('Draft auto-save error:', err);
      setSaveStatus('saved');
    }
  };

  // -------------------------------------------------------------
  // EXPORT PIPELINE (HIGH-RES PNG & MULTI-PAGE PDF)
  // -------------------------------------------------------------
  const handleExportPNG = async (options) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // High resolution multiplier (2x standard = 300 DPI quality)
    const multiplier = options.resolution === 300 ? 2 : 1;
    const dataUrl = canvas.toDataURL({
      format: 'png',
      multiplier,
      quality: 1
    });

    // Trigger browser download
    const link = document.createElement('a');
    link.download = `${projectTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Page_${currentPageIndex + 1}.png`;
    link.href = dataUrl;
    link.click();

    // Record export in DB
    await api.recordDocumentExport(projectId, {
      export_format: 'png',
      file_url: link.download,
      page_count: 1,
      export_settings: options
    });
  };

  const handleExportPDF = async (options) => {
    saveCurrentPageState();
    const isPortrait = options.orientation !== 'landscape';
    const pdf = new jsPDF({
      orientation: isPortrait ? 'portrait' : 'landscape',
      unit: 'pt',
      format: options.pageSize === 'Letter' ? 'letter' : 'a4'
    });

    const pagesToExport = options.exportScope === 'current'
      ? [pages[currentPageIndex]]
      : pages;

    for (let i = 0; i < pagesToExport.length; i++) {
      if (i > 0) pdf.addPage();
      const page = pagesToExport[i];

      // Render page onto an offscreen canvas
      const offscreenEl = document.createElement('canvas');
      offscreenEl.width = page.width || 794;
      offscreenEl.height = page.height || 1123;

      const offCanvas = new fabric.Canvas(offscreenEl, {
        width: page.width || 794,
        height: page.height || 1123,
        backgroundColor: '#ffffff'
      });

      // Synchronous background render if available
      if (page.background_asset_url) {
        await new Promise((resolve) => {
          const img = new window.Image();
          img.crossOrigin = 'anonymous';
          img.src = page.background_asset_url;
          img.onload = () => {
            const fImg = new fabric.FabricImage(img, {
              originX: 'left',
              originY: 'top',
              scaleX: offCanvas.width / img.width,
              scaleY: offCanvas.height / img.height
            });
            offCanvas.backgroundImage = fImg;
            resolve();
          };
          img.onerror = () => resolve();
        });
      }

      // Add text layers
      if (page.text_layers) {
        page.text_layers.forEach(l => addTextToCanvas(offCanvas, l, false));
      }
      offCanvas.renderAll();

      const imgData = offCanvas.toDataURL({ format: 'jpeg', quality: 0.95 });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);

      offCanvas.dispose();
    }

    const pdfFilename = `${projectTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Document.pdf`;
    pdf.save(pdfFilename);

    await api.recordDocumentExport(projectId, {
      export_format: 'pdf',
      file_url: pdfFilename,
      page_count: pagesToExport.length,
      export_settings: options
    });
  };

  // -------------------------------------------------------------
  // ATTACH TO ASSIGNMENT WORKFLOW
  // -------------------------------------------------------------
  const handleOpenAttachWorkflow = async () => {
    saveCurrentPageState();
    await performSaveProject();

    // Check if we have an assignment context or need to find one
    if (assignmentId) {
      try {
        const assign = await api.getAssignmentById(assignmentId);
        setActiveAssignmentForSubmit(assign);
        setShowSubmitModal(true);
      } catch (e) {
        openGenericSubmission();
      }
    } else {
      openGenericSubmission();
    }
  };

  const openGenericSubmission = async () => {
    try {
      const res = await api.getAssignments({ status: 'all', limit: 1 });
      if (res && res.assignments && res.assignments.length > 0) {
        setActiveAssignmentForSubmit(res.assignments[0]);
        setShowSubmitModal(true);
      } else {
        alert('No active assignment available to attach to.');
      }
    } catch (err) {
      alert('Could not retrieve assignments.');
    }
  };

  // Zoom handlers
  const handleZoom = (factor) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const newZoom = Math.min(Math.max(0.4, zoom * factor), 2.5);
    setZoom(newZoom);
    canvas.setZoom(newZoom);
    canvas.renderAll();
  };

  const handleZoomFit = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !containerRef.current) return;
    const containerW = containerRef.current.clientWidth - 48;
    const fitZoom = Math.min(1.0, containerW / canvas.width);
    setZoom(fitZoom);
    canvas.setZoom(fitZoom);
    canvas.viewportTransform = [fitZoom, 0, 0, fitZoom, 0, 0];
    canvas.renderAll();
  };

  return (
    <div className="doc-studio fade-in">
      {/* 1. Header Toolbar */}
      <header className="doc-studio__header">
        <div className="doc-studio__top-row">
          <div className="doc-studio__project-meta">
            <button
              className="doc-studio__icon-btn"
              onClick={onBack || (() => onNavigate && onNavigate('dashboard'))}
              title="Return to Student Workspace"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
            </button>
            <input
              type="text"
              className="doc-studio__title-input"
              value={projectTitle}
              onChange={(e) => {
                setProjectTitle(e.target.value);
                triggerAutosave();
              }}
              title="Click to edit document title"
            />
            <span className={`doc-studio__save-badge ${saveStatus}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                {saveStatus === 'saved' ? 'check_circle' : 'sync'}
              </span>
              {saveStatus === 'saved' ? 'Draft Saved' : 'Saving...'}
            </span>
          </div>

          {/* Action Dock */}
          <div className="doc-studio__toolbar">
            {/* Undo / Redo */}
            <div style={{ display: 'flex', gap: 2 }}>
              <button
                className="doc-studio__icon-btn"
                onClick={handleUndo}
                title="Undo (Ctrl+Z)"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>undo</span>
              </button>
              <button
                className="doc-studio__icon-btn"
                onClick={handleRedo}
                title="Redo (Ctrl+Y)"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>redo</span>
              </button>
            </div>

            {/* Zoom Controls */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', padding: '2px 8px', borderRadius: 8, gap: 4 }}>
              <button
                className="doc-studio__icon-btn"
                onClick={() => handleZoom(0.85)}
                style={{ width: 26, height: 26 }}
                title="Zoom Out"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>remove</span>
              </button>
              <span style={{ fontSize: 12, fontWeight: 700, minWidth: 44, textAlign: 'center', fontFamily: 'monospace' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                className="doc-studio__icon-btn"
                onClick={() => handleZoom(1.15)}
                style={{ width: 26, height: 26 }}
                title="Zoom In"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
              </button>
              <button
                className="sw-btn sw-btn-secondary"
                onClick={handleZoomFit}
                style={{ padding: '2px 8px', fontSize: 11 }}
              >
                Fit
              </button>
            </div>

            {/* Multi-Page Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', padding: '2px 8px', borderRadius: 8, gap: 4 }}>
              <button
                className="doc-studio__icon-btn"
                disabled={currentPageIndex <= 0}
                onClick={() => handleSwitchPage(currentPageIndex - 1)}
                style={{ width: 26, height: 26 }}
                title="Previous Page"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
              </button>
              <span style={{ fontSize: 12, fontWeight: 700, padding: '0 4px' }}>
                Page {currentPageIndex + 1} of {pages.length}
              </span>
              <button
                className="doc-studio__icon-btn"
                disabled={currentPageIndex >= pages.length - 1}
                onClick={() => handleSwitchPage(currentPageIndex + 1)}
                style={{ width: 26, height: 26 }}
                title="Next Page"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
              </button>
              <button
                className="doc-studio__icon-btn"
                onClick={handleAddBlankPage}
                style={{ width: 26, height: 26 }}
                title="Add Blank Page"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
              </button>
              {pages.length > 1 && (
                <button
                  className="doc-studio__icon-btn"
                  onClick={handleRemovePage}
                  style={{ width: 26, height: 26, color: '#ba1a1a' }}
                  title="Delete Current Page"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                </button>
              )}
            </div>

            {/* Pan Hand Tool Toggle */}
            <button
              className={`doc-studio__icon-btn ${isPanMode ? 'active' : ''}`}
              onClick={() => setIsPanMode(!isPanMode)}
              title="Pan tool (drag document viewport)"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>pan_tool</span>
            </button>

            {/* Lock Background Toggle */}
            <button
              className={`doc-studio__icon-btn ${pages[currentPageIndex]?.background_locked ? 'active' : ''}`}
              onClick={toggleBackgroundLock}
              title={pages[currentPageIndex]?.background_locked ? 'Background is locked' : 'Background is unlocked (can move/resize)'}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                {pages[currentPageIndex]?.background_locked ? 'lock' : 'lock_open'}
              </span>
            </button>

            {/* Manual Save Button */}
            <button
              className="sw-btn sw-btn-secondary"
              onClick={performSaveProject}
              title="Save project draft"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span>
              Save
            </button>

            {/* Attach directly to assignment */}
            <button
              className="sw-btn sw-btn-studio"
              onClick={handleOpenAttachWorkflow}
              title="Attach this completed annotated document to an assignment submission"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>assignment_turned_in</span>
              Submit Work
            </button>

            {/* Export Dropdown Trigger */}
            <button
              className="sw-btn sw-btn-primary"
              onClick={() => setShowExportModal(true)}
              style={{ background: '#ea1e1c', color: '#ffffff' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
              Export
            </button>
          </div>
        </div>

        {/* Secondary Row: Quick Ingestion Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {/* Upload Scanned Doc / Image */}
            <label className="doc-studio__tool-btn" style={{ cursor: 'pointer' }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleUploadFile}
                style={{ display: 'none' }}
              />
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#ea1e1c' }}>add_photo_alternate</span>
              Upload Image
            </label>

            {/* Upload Multi-page PDF */}
            <label className="doc-studio__tool-btn" style={{ cursor: 'pointer' }}>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUploadFile}
                style={{ display: 'none' }}
              />
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#ba1a1a' }}>picture_as_pdf</span>
              Upload PDF
            </label>

            {/* Preset Paper Sheets */}
            <button
              className="doc-studio__tool-btn"
              onClick={() => {
                const updated = [...pages];
                updated[currentPageIndex].background_asset_url = '/assets/sample-worksheet.png';
                setPages(updated);
                if (fabricCanvasRef.current) {
                  loadPageBackground(fabricCanvasRef.current, updated[currentPageIndex]);
                }
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#0076cc' }}>science</span>
              Physics Worksheet
            </button>
          </div>

          {/* Quick Insertion Shortcuts */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="doc-studio__tool-btn"
              onClick={() => handleAddTextBox(false)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#0f172a' }}>title</span>
              Add Text Box
            </button>
            <button
              className="doc-studio__tool-btn active"
              onClick={() => handleAddTextBox(true)}
              style={{ background: '#ea1e1c', color: '#ffffff' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>draw</span>
              Add Handwriting Layer
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Studio Stage: Left Canvas Viewport vs Right Editing Suite */}
      <div className="doc-studio__main">
        {/* Left: Document Viewport Canvas */}
        <div className="doc-studio__viewport-container" ref={containerRef}>
          {/* Floating Sticky Tool Strip */}
          <div className="doc-studio__floating-tools">
            <button
              className={`doc-studio__icon-btn ${!isPanMode ? 'active' : ''}`}
              onClick={() => setIsPanMode(false)}
              title="Select / Move Tool"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>near_me</span>
            </button>
            <button
              className="doc-studio__icon-btn"
              onClick={() => handleAddTextBox(true)}
              title="Insert Handwritten Calculation"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#ea1e1c' }}>draw</span>
            </button>
            <button
              className="doc-studio__icon-btn"
              onClick={() => handleAddTextBox(false)}
              title="Insert Standard Text"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>text_fields</span>
            </button>
            <span style={{ width: 1, height: 16, background: '#cbd5e1', margin: '0 2px' }} />
            <button
              className="doc-studio__icon-btn"
              onClick={handleDuplicate}
              disabled={!selectedObject}
              title="Duplicate Selected Layer"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>content_copy</span>
            </button>
            <button
              className="doc-studio__icon-btn"
              onClick={handleDelete}
              disabled={!selectedObject}
              title="Delete Selected Layer"
              style={{ color: '#ba1a1a' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
            </button>
          </div>

          {/* The Canvas Sheet */}
          <div className="doc-studio__canvas-wrapper">
            <canvas ref={canvasElRef} />
          </div>

          {/* Resolution & Fidelity Indicator */}
          <div style={{ marginTop: 16, display: 'flex', gap: 12, fontSize: 12, color: '#64748b', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#16a34a' }}>check_circle</span>
              Vector Text Layers Active
            </span>
            <span>•</span>
            <span>Resolution: 300 DPI Rendering</span>
            <span>•</span>
            <span>Page {currentPageIndex + 1} of {pages.length}</span>
          </div>
        </div>

        {/* Right: Comprehensive Editing Suite Panel */}
        <aside className="doc-studio__sidebar">
          {/* Tabs */}
          <div className="doc-studio__tabs">
            <button
              className={`doc-studio__tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              Text
            </button>
            <button
              className={`doc-studio__tab-btn ${activeTab === 'handwriting' ? 'active' : ''}`}
              onClick={() => setActiveTab('handwriting')}
            >
              Style
            </button>
            <button
              className={`doc-studio__tab-btn ${activeTab === 'layout' ? 'active' : ''}`}
              onClick={() => setActiveTab('layout')}
            >
              Layout
            </button>
            <button
              className={`doc-studio__tab-btn ${activeTab === 'doc' ? 'active' : ''}`}
              onClick={() => setActiveTab('doc')}
            >
              Doc
            </button>
          </div>

          {/* Mandatory Handwriting Typography Notice */}
          <div className="doc-studio__notice">
            <strong>Typography Notice:</strong> Handwriting-style rendering is a visual typography feature. Do not claim that generated text is authentic human handwriting or use it to misrepresent authorship.
          </div>

          {/* TAB 1: TEXT & CONTENT */}
          {activeTab === 'text' && (
            <div className="doc-studio__panel-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 18 }}>text_fields</span>
                  Text & Content
                </h3>
                {selectedObject && (
                  <span style={{ fontSize: 11, background: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                    Active Layer
                  </span>
                )}
              </div>

              {/* Text content textarea */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Text Content:</label>
                  <span style={{ fontSize: 11, color: '#64748b' }}>Insert symbol:</span>
                </div>

                {/* Math Symbol Toolbar */}
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6, background: '#f8fafc', padding: 6, borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  {MATH_SYMBOLS.map(sym => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => handleInsertSymbol(sym)}
                      style={{ padding: '2px 6px', fontSize: 12, background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 4, cursor: 'pointer' }}
                      title={`Insert ${sym}`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={textProps.text}
                  disabled={!selectedObject}
                  placeholder={selectedObject ? 'Type text...' : 'Select a text object on the document to edit'}
                  onChange={(e) => updateActiveText('text', e.target.value)}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14, boxSizing: 'border-box' }}
                />
              </div>

              {/* Font Family Dropdown */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Font Family:
                </label>
                <select
                  value={textProps.fontFamily}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('fontFamily', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
                >
                  <optgroup label="Handwriting & Notes">
                    {HANDWRITING_FONTS.filter(f => f.isHandwriting).map(f => (
                      <option key={f.value} value={f.value}>{f.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Clean Typography">
                    {HANDWRITING_FONTS.filter(f => !f.isHandwriting).map(f => (
                      <option key={f.value} value={f.value}>{f.name}</option>
                    ))}
                  </optgroup>
                </select>

                {/* Live Font Preview Badge */}
                <div className="doc-studio__font-preview" style={{ fontFamily: textProps.fontFamily }}>
                  Sample: k = 42.5 N/m (ω₀ = 9.72 rad/s)
                </div>
              </div>

              {/* Font Size */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Font Size:</label>
                  <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace' }}>{textProps.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="72"
                  value={textProps.fontSize}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('fontSize', e.target.value)}
                  style={{ width: '100%', accentColor: '#ea1e1c' }}
                />
              </div>

              {/* Ink & Pigment Palette */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  Ink Palette & Color:
                </label>
                <div className="doc-studio__color-grid">
                  {INK_PALETTE.map(item => (
                    <button
                      key={item.color}
                      type="button"
                      disabled={!selectedObject}
                      className={`doc-studio__color-btn ${textProps.fill === item.color ? 'active' : ''}`}
                      onClick={() => updateActiveText('fill', item.color)}
                    >
                      <span className="doc-studio__color-swatch" style={{ background: item.color }} />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>
                {/* Custom Color Picker */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                  <span style={{ fontSize: 12, color: '#64748b' }}>Custom Hex Color:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="color"
                      value={textProps.fill}
                      disabled={!selectedObject}
                      onChange={(e) => updateActiveText('fill', e.target.value)}
                      style={{ cursor: 'pointer', border: 'none', background: 'transparent', width: 28, height: 28 }}
                    />
                    <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>{textProps.fill}</span>
                  </div>
                </div>
              </div>

              {/* Formatting & Alignment */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  Alignment & Formatting:
                </label>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  {/* Alignment buttons */}
                  <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 2 }}>
                    {['left', 'center', 'right', 'justify'].map(align => (
                      <button
                        key={align}
                        type="button"
                        className={`doc-studio__icon-btn ${textProps.textAlign === align ? 'active' : ''}`}
                        onClick={() => updateActiveText('textAlign', align)}
                        title={`Align ${align}`}
                        style={{ width: 28, height: 28 }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                          {align === 'left' ? 'format_align_left' : align === 'center' ? 'format_align_center' : align === 'right' ? 'format_align_right' : 'format_align_justify'}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Style buttons */}
                  <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 2, gap: 2 }}>
                    <button
                      type="button"
                      className={`doc-studio__icon-btn ${textProps.fontWeight === 'bold' ? 'active' : ''}`}
                      onClick={() => updateActiveText('fontWeight', textProps.fontWeight === 'bold' ? 'normal' : 'bold')}
                      style={{ width: 28, height: 28, fontWeight: 800 }}
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      className={`doc-studio__icon-btn ${textProps.fontStyle === 'italic' ? 'active' : ''}`}
                      onClick={() => updateActiveText('fontStyle', textProps.fontStyle === 'italic' ? 'normal' : 'italic')}
                      style={{ width: 28, height: 28, fontStyle: 'italic' }}
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      className={`doc-studio__icon-btn ${textProps.underline ? 'active' : ''}`}
                      onClick={() => updateActiveText('underline', !textProps.underline)}
                      style={{ width: 28, height: 28, textDecoration: 'underline' }}
                      title="Underline"
                    >
                      U
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STYLE & HANDWRITING REALISM */}
          {activeTab === 'handwriting' && (
            <div className="doc-studio__panel-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 14px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 18 }}>tune</span>
                Typography & Spacing Controls
              </h3>

              {/* Letter Spacing (Kerning) */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Letter Spacing (Kerning):</label>
                  <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{textProps.charSpacing} px</span>
                </div>
                <input
                  type="range"
                  min="-2"
                  max="10"
                  step="0.5"
                  value={textProps.charSpacing}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('charSpacing', e.target.value)}
                  style={{ width: '100%', accentColor: '#ea1e1c' }}
                />
              </div>

              {/* Line Height (Leading) */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Line Spacing / Leading:</label>
                  <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{textProps.lineHeight}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="2.6"
                  step="0.1"
                  value={textProps.lineHeight}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('lineHeight', e.target.value)}
                  style={{ width: '100%', accentColor: '#ea1e1c' }}
                />
              </div>

              {/* Handwriting Micro-Rotation Angle */}
              <div style={{ marginBottom: 14, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#ea1e1c' }}>rotate_right</span>
                    Handwriting Slant Angle:
                  </label>
                  <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace', color: '#ea1e1c' }}>
                    {textProps.angle > 0 ? `+${textProps.angle}` : textProps.angle}°
                  </span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="0.2"
                  value={textProps.angle}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('angle', e.target.value)}
                  style={{ width: '100%', accentColor: '#ea1e1c' }}
                />
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  Realistic handwriting tilt typically slants +0.8° to +1.6°.
                </div>
              </div>

              {/* Ink Bleed Opacity */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Ink Opacity:</label>
                  <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{Math.round(textProps.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="100"
                  value={Math.round(textProps.opacity * 100)}
                  disabled={!selectedObject}
                  onChange={(e) => updateActiveText('opacity', e.target.value)}
                  style={{ width: '100%', accentColor: '#ea1e1c' }}
                />
              </div>
            </div>
          )}

          {/* TAB 3: SPATIAL LAYOUT & COORDINATES */}
          {activeTab === 'layout' && (
            <div className="doc-studio__panel-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 14px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 18 }}>dashboard_customize</span>
                Spatial Coordinates & Layering
              </h3>

              {/* Coordinate Matrix 2x2 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>X Position</div>
                  <input
                    type="number"
                    value={textProps.left}
                    disabled={!selectedObject}
                    onChange={(e) => updateActiveText('left', e.target.value)}
                    style={{ width: '100%', padding: '4px 6px', fontSize: 13, fontWeight: 700, fontFamily: 'monospace', border: 'none', background: 'transparent' }}
                  />
                </div>
                <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Y Position</div>
                  <input
                    type="number"
                    value={textProps.top}
                    disabled={!selectedObject}
                    onChange={(e) => updateActiveText('top', e.target.value)}
                    style={{ width: '100%', padding: '4px 6px', fontSize: 13, fontWeight: 700, fontFamily: 'monospace', border: 'none', background: 'transparent' }}
                  />
                </div>
                <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Width (Bounding)</div>
                  <input
                    type="number"
                    value={textProps.width}
                    disabled={!selectedObject}
                    onChange={(e) => updateActiveText('width', e.target.value)}
                    style={{ width: '100%', padding: '4px 6px', fontSize: 13, fontWeight: 700, fontFamily: 'monospace', border: 'none', background: 'transparent' }}
                  />
                </div>
                <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Rotation</div>
                  <div style={{ padding: '4px 6px', fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>
                    {textProps.angle}°
                  </div>
                </div>
              </div>

              {/* Layer Ordering Buttons */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  Layer Stacking Order:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button className="sw-btn sw-btn-secondary" onClick={handleBringToFront} disabled={!selectedObject}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>vertical_align_top</span>
                    Bring to Front
                  </button>
                  <button className="sw-btn sw-btn-secondary" onClick={handleBringForward} disabled={!selectedObject}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_upward</span>
                    Bring Forward
                  </button>
                  <button className="sw-btn sw-btn-secondary" onClick={handleSendBackward} disabled={!selectedObject}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_downward</span>
                    Send Backward
                  </button>
                  <button className="sw-btn sw-btn-secondary" onClick={handleSendToBack} disabled={!selectedObject}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>vertical_align_bottom</span>
                    Send to Back
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="sw-btn sw-btn-secondary" onClick={handleDuplicate} disabled={!selectedObject} style={{ flex: 1 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>content_copy</span>
                  Duplicate
                </button>
                <button className="sw-btn" onClick={handleDelete} disabled={!selectedObject} style={{ flex: 1, background: '#fee2e2', color: '#b91c1c' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                  Delete
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: DOCUMENT CONFIG & PAGES */}
          {activeTab === 'doc' && (
            <div className="doc-studio__panel-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 14px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 18 }}>description</span>
                Document Configuration
              </h3>

              <div style={{ fontSize: 13, color: '#334155', marginBottom: 12 }}>
                <div><strong>Total Pages:</strong> {pages.length}</div>
                <div><strong>Active Page:</strong> Page {currentPageIndex + 1}</div>
                <div><strong>Canvas Dimensions:</strong> {pages[currentPageIndex]?.width} × {pages[currentPageIndex]?.height} px</div>
                <div><strong>Background State:</strong> {pages[currentPageIndex]?.background_locked ? 'Locked' : 'Unlocked'}</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button className="sw-btn sw-btn-secondary" onClick={handleAddBlankPage}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>note_add</span>
                  Add Blank Page
                </button>
                <button className="sw-btn sw-btn-secondary" onClick={toggleBackgroundLock}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    {pages[currentPageIndex]?.background_locked ? 'lock_open' : 'lock'}
                  </span>
                  {pages[currentPageIndex]?.background_locked ? 'Unlock Background' : 'Lock Background'}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <ExportModal
          project={{ id: projectId, title: projectTitle }}
          pages={pages}
          onExportPNG={handleExportPNG}
          onExportPDF={handleExportPDF}
          onClose={() => setShowExportModal(false)}
          onAttachToAssignment={handleOpenAttachWorkflow}
        />
      )}

      {/* Submission Modal to directly submit document */}
      {showSubmitModal && activeAssignmentForSubmit && (
        <SubmissionModal
          assignment={activeAssignmentForSubmit}
          preselectedDocument={{ id: projectId, title: projectTitle }}
          onClose={() => setShowSubmitModal(false)}
          onSuccess={() => {
            setShowSubmitModal(false);
            alert(`Document successfully submitted for "${activeAssignmentForSubmit.title}"!`);
            if (onNavigate) onNavigate('dashboard');
          }}
        />
      )}
    </div>
  );
}
