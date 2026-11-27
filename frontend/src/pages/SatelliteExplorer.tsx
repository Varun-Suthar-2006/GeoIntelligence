import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Rectangle, Tooltip, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Layers,
  Calendar,
  MapPin,
  Eye,
  Info,
  CheckCircle2,
  Cloud,
  Compass,
  Search,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  Globe,
  Crosshair,
  Wind,
  Thermometer,
  CloudRain,
  Gauge,
  Activity,
  Navigation,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Square,
  Radio,
  SlidersHorizontal,
  Flame,
  Droplets,
  Terminal,
  Download,
  FileText,
  Check,
  Lock,
  Unlock,
  Play,
  Waves,
  Sliders,
  Maximize2,
  SplitSquareVertical
} from 'lucide-react';
import { api } from '../services/api';
import { SatelliteImage, Dataset, STACHotspot, STACGranule, MeteorologicalIntelligence, AOITrackResult } from '../types';

// Fix default leaflet marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

function CoordinateTracker({
  onCoordChange,
  isSelectingAoi,
  onMapClick,
}: {
  onCoordChange: (lat: number, lon: number) => void;
  isSelectingAoi: boolean;
  onMapClick: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    mousemove(e) {
      onCoordChange(e.latlng.lat, e.latlng.lng);
    },
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Preset research & operational AOIs for rapid demonstration
const PRESET_AOIS = [
  {
    name: 'Montpellier Urban Center',
    category: 'Urban Growth & Soil Sealing',
    bbox: [3.84, 43.58, 3.92, 43.64] as [number, number, number, number],
    center: [43.61, 3.88] as [number, number],
  },
  {
    name: 'Valencia Riverbed Zone',
    category: 'Hydrology & Flooding Risk',
    bbox: [-0.42, 39.43, -0.32, 39.50] as [number, number, number, number],
    center: [39.465, -0.37] as [number, number],
  },
  {
    name: 'Las Vegas Desert Basin',
    category: 'Suburban Expansion & Water Stress',
    bbox: [-115.22, 36.12, -115.10, 36.20] as [number, number, number, number],
    center: [36.16, -115.16] as [number, number],
  },
  {
    name: 'Dubai Palm & Coastline',
    category: 'Coastal Land Reclamation',
    bbox: [55.10, 25.08, 55.20, 25.16] as [number, number, number, number],
    center: [25.12, 55.15] as [number, number],
  },
  {
    name: 'Rio Coastal Forest',
    category: 'Deforestation & Microclimate',
    bbox: [-43.25, -22.95, -43.15, -22.88] as [number, number, number, number],
    center: [-22.915, -43.20] as [number, number],
  },
  {
    name: 'ISRO Bangalore Space City',
    category: 'Tech Infrastructure Growth',
    bbox: [77.54, 12.92, 77.66, 13.04] as [number, number, number, number],
    center: [12.98, 77.60] as [number, number],
  },
  {
    name: 'Sriharikota SHAR Range',
    category: 'Coastal Barrier Island Dynamics',
    bbox: [80.18, 13.68, 80.28, 13.78] as [number, number, number, number],
    center: [13.73, 80.23] as [number, number],
  },
];

export const SatelliteExplorer: React.FC = () => {
  const [images, setImages] = useState<SatelliteImage[]>([]);
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lon: number }>({ lat: 43.6045, lon: 3.8767 });
  const [mapCenter, setMapCenter] = useState<[number, number]>([43.6045, 3.8767]);
  const [mapZoom, setMapZoom] = useState<number>(12);
  const [basemap, setBasemap] = useState<'esri' | 'dark' | 'osm'>('esri');
  const [loading, setLoading] = useState(true);

  // Map AOI Selection & Acceptance State (The Core Autonomous Workflow)
  const [isSelectingAoi, setIsSelectingAoi] = useState<boolean>(false);
  const [aoiStartPoint, setAoiStartPoint] = useState<[number, number] | null>(null);
  const [selectedAoi, setSelectedAoi] = useState<[number, number, number, number]>([3.84, 43.58, 3.92, 43.64]);
  const [isAoiAccepted, setIsAoiAccepted] = useState<boolean>(true);
  const [activePresetName, setActivePresetName] = useState<string>('Montpellier Urban Center');

  // Temporal Epoch Sourcing State
  const [baselineMode, setBaselineMode] = useState<'1_month' | '6_months' | '1_year' | '3_years' | '5_years' | 'custom'>('1_year');
  const [cloudThreshold, setCloudThreshold] = useState<number>(15.0);

  // Autonomous Ingestion & Inference State
  const [processingInference, setProcessingInference] = useState<boolean>(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [aoiResult, setAoiResult] = useState<AOITrackResult | null>(null);

  // Overlay Visualization Controls
  const [showCurtainSwipe, setShowCurtainSwipe] = useState<boolean>(false);
  const [swipeDividerPos, setSwipeDividerPos] = useState<number>(50);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showVectorPolygons, setShowVectorPolygons] = useState<boolean>(true);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);

  // Real-time Environmental Telemetry State
  const [weather, setWeather] = useState<MeteorologicalIntelligence | null>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);

  useEffect(() => {
    api.getImages()
      .then((imgs) => {
        setImages(imgs);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Initialization error:', err);
        setLoading(false);
      });

    // Auto-fetch atmospheric telemetry for default target
    fetchWeather(selectedAoi);
  }, []);

  const fetchWeather = async (bbox: [number, number, number, number]) => {
    setLoadingWeather(true);
    try {
      const data = await api.getEnvironmentalConditions({ bbox });
      setWeather(data);
    } catch (err: any) {
      console.error('Weather fetch error:', err);
    } finally {
      setLoadingWeather(false);
    }
  };

  const handleMapClick = (lat: number, lon: number) => {
    if (!isSelectingAoi) {
      return;
    }

    if (!aoiStartPoint) {
      // First corner placed
      setAoiStartPoint([lat, lon]);
    } else {
      // Second corner placed, finalize bounding box
      const min_lon = Math.min(aoiStartPoint[1], lon);
      const max_lon = Math.max(aoiStartPoint[1], lon);
      const min_lat = Math.min(aoiStartPoint[0], lat);
      const max_lat = Math.max(aoiStartPoint[0], lat);
      const newBbox: [number, number, number, number] = [min_lon, min_lat, max_lon, max_lat];

      setSelectedAoi(newBbox);
      setAoiStartPoint(null);
      setIsSelectingAoi(false);
      setIsAoiAccepted(false); // User must accept the new AOI
      setActivePresetName('Custom Map Coordinate Selection');
      setAoiResult(null);
      setShowCurtainSwipe(false);

      fetchWeather(newBbox);
    }
  };

  const handleSelectPresetAoi = (preset: typeof PRESET_AOIS[0]) => {
    setSelectedAoi(preset.bbox);
    setActivePresetName(preset.name);
    setMapCenter(preset.center);
    setMapZoom(13);
    setIsAoiAccepted(true);
    setAoiResult(null);
    setShowCurtainSwipe(false);
    fetchWeather(preset.bbox);
  };

  const handleAcceptAoi = () => {
    setIsAoiAccepted(true);
    setTerminalLogs((prev) => [
      ...prev.slice(-4),
      `[SYS_LOCK] Target AOI locked: [${selectedAoi.map(v => v.toFixed(3)).join(', ')}]`,
      `[GEO_METRIC] Metric projection established: EPSG:6933`,
      `[TEMPORAL] Awaiting baseline epoch execution...`
    ]);
  };

  const handleExecuteAutonomousComparison = async () => {
    if (!selectedAoi) return;
    setProcessingInference(true);
    setAoiResult(null);
    setShowCurtainSwipe(false);

    setTerminalLogs([
      `[01/05] Slicing geographic bounds: [${selectedAoi.map(v => v.toFixed(3)).join(', ')}]`,
      `[02/05] Interrogating AWS STAC & Sentinel-2 L2A catalog (Max Cloud < ${cloudThreshold}%)...`,
      `[03/05] Slicing sub-pixel raster patches in EPSG:6933 Equal-Area projection...`,
      `[04/05] Executing PyTorch Siamese U-Net neural change inference...`,
      `[05/05] Delineating vector contours and computing metric surface area...`
    ]);

    try {
      const result = await api.trackAoiChanges({
        bbox: selectedAoi,
        baseline_mode: baselineMode,
        cloud_threshold: cloudThreshold,
        threshold: 0.45,
        min_area_m2: 100.0,
      });

      setAoiResult(result);
      if (result.meteorological_intelligence) {
        setWeather(result.meteorological_intelligence);
      }
      setShowCurtainSwipe(true);
      setTerminalLogs((prev) => [
        ...prev,
        `[INFERENCE_COMPLETE] Alteration detected: ${result.change_quantification.total_changed_ha.toFixed(1)} Ha (${result.change_quantification.change_percentage_of_scene}%)`,
        `[DOMINANT_CLASS] Primary transition: ${result.change_quantification.dominant_transition}`,
        `[DISPLAY] Interactive Dual-Epoch Curtain Swipe activated.`
      ]);
    } catch (err: any) {
      console.error('AOI tracking error:', err);
      alert('Error during autonomous comparison: ' + (err.message || 'Server timeout or invalid bounding box'));
    } finally {
      setProcessingInference(false);
    }
  };

  const handleExportPdfReport = async () => {
    setDownloadingPdf(true);
    try {
      // Find or trigger report generation
      const analyses = await api.getAnalyses();
      if (analyses.length > 0) {
        const rep = await api.generateReport(analyses[0].id, `Mission Dossier - ${activePresetName}`);
        const downloadUrl = api.getReportDownloadUrl(rep.id);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', `GeoIntelligence_Report_${analyses[0].id.slice(0, 8)}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert('Please run a full change analysis first to compile the report.');
      }
    } catch (err: any) {
      alert('Failed to compile PDF dossier: ' + (err.message || 'Server error'));
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Compute metric area of current selection
  const aoiBounds: [[number, number], [number, number]] = [
    [selectedAoi[1], selectedAoi[0]],
    [selectedAoi[3], selectedAoi[2]],
  ];
  const deltaLon = Math.abs(selectedAoi[2] - selectedAoi[0]);
  const deltaLat = Math.abs(selectedAoi[3] - selectedAoi[1]);
  // Metric approximation for HUD display
  const approxHa = Math.round(deltaLon * 111.32 * deltaLat * 110.57 * 100 * 10) / 10;
  const approxSqKm = Math.round((approxHa / 100) * 100) / 100;

  return (
    <div className="flex h-[calc(100vh-3rem)] w-full overflow-hidden bg-[#070A11] text-slate-200 font-mono text-xs">
      {/* =========================================================================
          LEFT DOCK: AOI TARGET WORKBENCH & TEMPORAL BASELINE CONTROLLER
          ========================================================================= */}
      <div className="w-80 border-r border-[#1E293B] bg-[#090D16] flex flex-col shrink-0 z-20 select-none">
        {/* Module Header */}
        <div className="p-3 border-b border-[#1E293B] bg-[#0E131F] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            <span className="font-bold tracking-wider text-slate-100 uppercase text-[11px]">
              AOI TARGET WORKBENCH
            </span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
            AUTO-SOURCE
          </span>
        </div>

        {/* Scrollable Workbench Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
          {/* STEP 1: SPATIAL AOI SPECIFICATION */}
          <div className="p-2.5 rounded bg-[#0E131F] border border-[#1E293B] space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>01 // TARGET BOUNDARY</span>
              </span>
              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                isAoiAccepted
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/80'
                  : 'bg-amber-950/60 text-amber-400 border-amber-800/80'
              }`}>
                {isAoiAccepted ? 'LOCKED & ACCEPTED' : 'AWAITING ACCEPTANCE'}
              </span>
            </div>

            {/* Area & Coordinate Readout */}
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                <div className="text-slate-500">SURFACE EXTENT:</div>
                <div className="text-cyan-400 font-bold text-xs mt-0.5">{approxHa.toLocaleString()} Ha</div>
                <div className="text-slate-500 text-[9px]">({approxSqKm} km²)</div>
              </div>
              <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                <div className="text-slate-500">GROUND GRID:</div>
                <div className="text-slate-200 font-bold text-xs mt-0.5">512 x 512 px</div>
                <div className="text-slate-500 text-[9px]">10.0m / Pixel</div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 space-y-0.5 bg-[#070A11] p-1.5 rounded border border-[#1E293B]">
              <div className="text-slate-500">BOUNDING COORDINATES (WGS-84):</div>
              <div className="text-slate-300 truncate">
                [{selectedAoi.map(v => v.toFixed(3)).join(', ')}]
              </div>
            </div>

            {/* Drawing Tools */}
            <div className="space-y-1.5 pt-1">
              <button
                onClick={() => {
                  setIsSelectingAoi(!isSelectingAoi);
                  setAoiStartPoint(null);
                }}
                className={`w-full py-1.5 px-2.5 rounded text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all border ${
                  isSelectingAoi
                    ? 'bg-amber-950/60 text-amber-300 border-amber-500 animate-pulse'
                    : 'bg-[#161F30] text-slate-200 border-[#1E293B] hover:border-slate-500'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{isSelectingAoi ? 'CLICK 2 CORNERS ON MAP...' : '📐 DEFINE CUSTOM BOUNDS'}</span>
              </button>

              {/* Preset Targets */}
              <div>
                <label className="text-[10px] text-slate-500 block mb-1">OPERATIONAL STUDY TARGETS:</label>
                <select
                  value={activePresetName}
                  onChange={(e) => {
                    const found = PRESET_AOIS.find((p) => p.name === e.target.value);
                    if (found) handleSelectPresetAoi(found);
                  }}
                  className="w-full text-[11px] bg-[#070A11] border border-[#1E293B] rounded px-2 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  {PRESET_AOIS.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Accept Target Button */}
              {!isAoiAccepted && (
                <button
                  onClick={handleAcceptAoi}
                  className="w-full py-2 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all border border-emerald-400 shadow-md"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>ACCEPT AREA AS TARGET</span>
                </button>
              )}
            </div>
          </div>

          {/* STEP 2: DUAL-EPOCH TEMPORAL BASELINE */}
          <div className={`p-2.5 rounded bg-[#0E131F] border border-[#1E293B] space-y-2.5 transition-all ${
            !isAoiAccepted ? 'opacity-50 pointer-events-none' : ''
          }`}>
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>02 // TEMPORAL BASELINE</span>
              </span>
              <span className="text-[9px] text-slate-500">NO UPLOADS NEEDED</span>
            </div>

            {/* Current Epoch T2 */}
            <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B] space-y-0.5 text-[10px]">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">EPOCH T2 (CURRENT):</span>
                <span className="text-emerald-400 font-bold">LATEST PASS</span>
              </div>
              <div className="text-slate-300">Sentinel-2 L2A BOA Surface Reflectance</div>
              <div className="text-slate-500 text-[9px]">Auto-screened cloud cover: &lt; 5%</div>
            </div>

            {/* Baseline Epoch T1 */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 block">EPOCH T1 (HISTORICAL BASELINE):</label>
              <div className="grid grid-cols-3 gap-1 text-[10px]">
                {[
                  { key: '1_month', label: '-1 MONTH' },
                  { key: '6_months', label: '-6 MONTHS' },
                  { key: '1_year', label: '-1 YR (DEF)' },
                  { key: '3_years', label: '-3 YEARS' },
                  { key: '5_years', label: '-5 YEARS' },
                  { key: 'custom', label: 'CUSTOM' },
                ].map((b) => (
                  <button
                    key={b.key}
                    onClick={() => setBaselineMode(b.key as any)}
                    className={`py-1 px-1.5 rounded text-center border transition-all ${
                      baselineMode === b.key
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-500 font-bold'
                        : 'bg-[#070A11] text-slate-400 border-[#1E293B] hover:border-slate-500'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cloud Filter Slider */}
            <div className="space-y-1 pt-1 border-t border-[#1E293B]">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-500">CLOUD SCREEN THRESHOLD:</span>
                <span className="text-slate-300 font-bold">&lt; {cloudThreshold}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="5"
                value={cloudThreshold}
                onChange={(e) => setCloudThreshold(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* STEP 3: EXECUTE INGESTION & COMPARISON */}
          <div className="space-y-2">
            <button
              onClick={handleExecuteAutonomousComparison}
              disabled={processingInference || !isAoiAccepted}
              className="w-full py-2.5 px-3 rounded bg-gradient-to-r from-blue-700 to-cyan-700 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-40 text-white font-bold text-[11px] flex items-center justify-center gap-2 transition-all border border-cyan-400 shadow-lg cursor-pointer"
            >
              {processingInference ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AUTONOMOUS PIPELINE EXECUTING...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>INITIATE SOURCING & INFERENCE</span>
                </>
              )}
            </button>

            {/* Tactical Processing Feed */}
            {terminalLogs.length > 0 && (
              <div className="p-2 rounded bg-black/90 border border-slate-800 text-[10px] space-y-1 max-h-32 overflow-y-auto">
                <div className="text-slate-500 flex items-center gap-1 border-b border-slate-900 pb-0.5">
                  <Terminal className="w-3 h-3 text-cyan-400" />
                  <span>TELEMETRY STREAM:</span>
                </div>
                {terminalLogs.map((log, idx) => (
                  <div key={idx} className="text-slate-400 leading-tight">
                    <span className="text-cyan-500 mr-1">&gt;</span>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Coordinate Bar */}
        <div className="p-2 border-t border-[#1E293B] bg-[#0E131F] text-[10px] text-slate-400 flex justify-between items-center">
          <span>LAT: {cursorCoords.lat.toFixed(4)}°</span>
          <span>LON: {cursorCoords.lon.toFixed(4)}°</span>
        </div>
      </div>

      {/* =========================================================================
          CENTER CANVAS: GIS MAP & DIRECT IN-MAP CURTAIN SWIPE VIEWER
          ========================================================================= */}
      <div className="flex-1 relative h-full flex flex-col bg-black">
        {/* Top Precision Ribbon */}
        <div className="h-8 bg-[#090D16] border-b border-[#1E293B] px-3 flex items-center justify-between text-[11px] text-slate-400 z-10 select-none">
          <div className="flex items-center space-x-3">
            <span className="text-slate-500">TARGET:</span>
            <span className="text-slate-200 font-bold">{activePresetName}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-500">BOUNDS:</span>
            <span className="text-cyan-400 font-semibold">{approxHa.toLocaleString()} Ha</span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-slate-500">BASEMAP:</span>
            <div className="flex rounded border border-[#1E293B] bg-[#0E131F] p-0.5 text-[10px]">
              <button
                onClick={() => setBasemap('esri')}
                className={`px-2 py-0.5 rounded transition-all ${
                  basemap === 'esri' ? 'bg-[#1E293B] text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ESRI SAT
              </button>
              <button
                onClick={() => setBasemap('dark')}
                className={`px-2 py-0.5 rounded transition-all ${
                  basemap === 'dark' ? 'bg-[#1E293B] text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                DARK MATTER
              </button>
              <button
                onClick={() => setBasemap('osm')}
                className={`px-2 py-0.5 rounded transition-all ${
                  basemap === 'osm' ? 'bg-[#1E293B] text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                OSM
              </button>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className={`flex-1 w-full h-full relative ${isSelectingAoi ? 'cursor-crosshair' : ''}`}>
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            className="w-full h-full"
            zoomControl={false}
          >
            <MapController center={mapCenter} zoom={mapZoom} />
            <CoordinateTracker
              onCoordChange={(lat, lon) => setCursorCoords({ lat, lon })}
              isSelectingAoi={isSelectingAoi}
              onMapClick={handleMapClick}
            />

            {/* Basemap Selection */}
            {basemap === 'esri' && (
              <TileLayer
                attribution="&copy; Esri World Imagery"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maxZoom={18}
              />
            )}
            {basemap === 'dark' && (
              <TileLayer
                attribution="&copy; CartoDB Dark Matter"
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                maxZoom={19}
              />
            )}
            {basemap === 'osm' && (
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
              />
            )}

            {/* Target AOI Boundary (High-Contrast Cyan Box) */}
            <Rectangle
              bounds={aoiBounds}
              pathOptions={{
                color: '#06B6D4',
                weight: 2,
                dashArray: '5, 5',
                fillColor: '#06B6D4',
                fillOpacity: 0.12,
              }}
            >
              <Tooltip permanent direction="top" className="bg-[#090D16] text-cyan-300 font-mono text-[10px] border border-cyan-500/60 px-2 py-0.5 rounded shadow-lg">
                TARGET: {activePresetName} ({approxHa} Ha)
              </Tooltip>
            </Rectangle>

            {/* First Corner Temporary Marker */}
            {aoiStartPoint && (
              <Marker position={aoiStartPoint}>
                <Popup className="font-mono text-xs">Corner 1: [{aoiStartPoint[0].toFixed(4)}, {aoiStartPoint[1].toFixed(4)}]</Popup>
              </Marker>
            )}

            {/* Render Vector Polygons from AI Change Detection */}
            {showVectorPolygons && aoiResult && aoiResult.geojson_polygons && (
              <GeoJSON
                data={aoiResult.geojson_polygons}
                style={(feature) => {
                  const type = feature?.properties?.change_type || '';
                  let color = '#E11D48'; // Red for deforestation
                  if (type.includes('Urban')) color = '#F59E0B'; // Amber
                  if (type.includes('Water') || type.includes('Flood')) color = '#3B82F6'; // Blue
                  if (type.includes('Agri')) color = '#10B981'; // Green
                  return {
                    color: color,
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 0.45,
                  };
                }}
              />
            )}
          </MapContainer>

          {/* DUAL-EPOCH CURTAIN SWIPE OVERLAY (Renders directly when compared) */}
          {showCurtainSwipe && aoiResult && aoiResult.temporal_epochs && (
            <div className="absolute bottom-4 left-4 z-[1000] w-96 rounded-lg bg-[#090D16]/95 border border-[#1E293B] p-3 shadow-2xl space-y-2 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5 text-[11px]">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <SplitSquareVertical className="w-3.5 h-3.5 text-cyan-400" />
                  <span>IN-MAP DUAL-EPOCH CURTAIN SWIPE</span>
                </span>
                <button
                  onClick={() => setShowCurtainSwipe(false)}
                  className="text-slate-500 hover:text-slate-300 text-[10px]"
                >
                  MINIMIZE
                </button>
              </div>

              {/* Curtain Canvas */}
              <div className="relative w-full h-44 rounded overflow-hidden border border-[#1E293B] bg-black select-none">
                {/* Earlier Image T1 */}
                {aoiResult.temporal_epochs.t1_epoch.preview_url && (
                  <img
                    src={`http://127.0.0.1:8000${aoiResult.temporal_epochs.t1_epoch.preview_url}`}
                    alt="Epoch T1"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {/* Later Image T2 with Inset Clip */}
                {aoiResult.temporal_epochs.t2_epoch.preview_url && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - swipeDividerPos}% 0 0)` }}
                  >
                    <img
                      src={`http://127.0.0.1:8000${aoiResult.temporal_epochs.t2_epoch.preview_url}`}
                      alt="Epoch T2"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/80 text-white font-mono text-[9px] border border-white/20">
                      T2 ({aoiResult.temporal_epochs.t2_epoch.date.split('T')[0]})
                    </span>
                  </div>
                )}

                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white font-mono text-[9px] border border-white/20">
                  T1 ({aoiResult.temporal_epochs.t1_epoch.date.split('T')[0]})
                </span>

                {/* Vertical Divider Line */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-lg pointer-events-none"
                  style={{ left: `${swipeDividerPos}%` }}
                />
              </div>

              {/* Slider Control */}
              <div className="flex items-center space-x-2 text-[10px]">
                <span className="text-slate-500">T1</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={swipeDividerPos}
                  onChange={(e) => setSwipeDividerPos(Number(e.target.value))}
                  className="flex-1 accent-cyan-400 h-1 bg-slate-800 rounded cursor-pointer"
                />
                <span className="text-slate-500">T2</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          RIGHT DOCK: TECHNICAL ANALYTICS DOSSIER & ATMOSPHERIC TELEMETRY
          ========================================================================= */}
      <div className="w-84 border-l border-[#1E293B] bg-[#090D16] flex flex-col shrink-0 z-20 select-none overflow-y-auto p-3 space-y-3.5">
        <div className="border-b border-[#1E293B] pb-2 flex items-center justify-between">
          <span className="font-bold tracking-wider text-slate-100 uppercase text-[11px] flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>ANALYTICS INSPECTOR</span>
          </span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#0E131F] text-slate-400 border border-[#1E293B]">
            ECMWF / NWP
          </span>
        </div>

        {/* Change Quantification Summary */}
        {aoiResult ? (
          <div className="p-3 rounded bg-[#0E131F] border border-cyan-800/60 space-y-2.5">
            <div className="flex justify-between items-center border-b border-[#1E293B] pb-1.5">
              <span className="text-[10px] text-cyan-400 font-bold uppercase">CHANGE QUANTIFICATION</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-950 text-rose-400 border border-rose-800 font-bold">
                {aoiResult.change_quantification.change_percentage_of_scene}% ALTERED
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                <div className="text-slate-500">TOTAL AOI EXTENT:</div>
                <div className="text-slate-200 font-bold text-xs mt-0.5">
                  {aoiResult.aoi_spatial.area_hectares.toFixed(1)} Ha
                </div>
                <div className="text-slate-500 text-[9px]">({aoiResult.aoi_spatial.area_sq_km.toFixed(2)} km²)</div>
              </div>

              <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                <div className="text-slate-500">CHANGED SURFACE:</div>
                <div className="text-rose-400 font-bold text-xs mt-0.5">
                  {aoiResult.change_quantification.total_changed_ha.toFixed(1)} Ha
                </div>
                <div className="text-slate-500 text-[9px]">{aoiResult.change_quantification.polygon_count} Polygons</div>
              </div>
            </div>

            <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B] text-[10px]">
              <div className="text-slate-500">PRIMARY TRANSITION VECTOR:</div>
              <div className="text-amber-400 font-bold mt-0.5">
                {aoiResult.change_quantification.dominant_transition}
              </div>
            </div>

            {/* Environmental Insights */}
            {aoiResult.environmental_correlation_insights && (
              <div className="p-2 rounded bg-[#070A11] border border-[#1E293B] text-[10px] space-y-1">
                <div className="text-slate-500 font-bold">PHYSICAL CORRELATION:</div>
                {aoiResult.environmental_correlation_insights.map((ins, i) => (
                  <p key={i} className="text-slate-300 leading-tight">
                    ▸ {ins}
                  </p>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 rounded bg-[#0E131F] border border-[#1E293B] text-[10px] text-slate-500 text-center py-6">
            Lock an AOI boundary and click "Initiate Sourcing & Inference" to compute metric change analytics.
          </div>
        )}

        {/* Atmospheric Telemetry Console */}
        <div className="p-3 rounded bg-[#0E131F] border border-[#1E293B] space-y-2.5">
          <div className="flex justify-between items-center border-b border-[#1E293B] pb-1.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              <span>ATMOSPHERIC TELEMETRY</span>
            </span>
            <span className="text-[9px] text-slate-500">ECMWF ERA5</span>
          </div>

          {loadingWeather ? (
            <div className="py-4 text-center text-slate-500 text-[10px]">Synchronizing atmospheric telemetry...</div>
          ) : weather ? (
            <div className="space-y-2 text-[10px]">
              {/* Temperature & Wind */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                  <div className="text-slate-500 flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-amber-400" />
                    <span>AIR TEMP (2m)</span>
                  </div>
                  <div className="text-slate-100 font-bold text-xs mt-0.5">{weather.temperature_c}°C</div>
                  <div className="text-slate-500 text-[9px]">Feels {weather.apparent_temperature_c}°C</div>
                </div>

                <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B]">
                  <div className="text-slate-500 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Wind className="w-3 h-3 text-cyan-400" />
                      <span>WIND</span>
                    </span>
                    <Navigation
                      className="w-3 h-3 text-cyan-400"
                      style={{ transform: `rotate(${weather.wind.direction_degrees}deg)` }}
                    />
                  </div>
                  <div className="text-slate-100 font-bold text-xs mt-0.5">{weather.wind.speed_kmh} km/h</div>
                  <div className="text-slate-500 text-[9px]">{weather.wind.direction_cardinal} ({weather.wind.direction_degrees}°)</div>
                </div>
              </div>

              {/* Cloud Attenuation */}
              <div className="p-1.5 rounded bg-[#070A11] border border-[#1E293B] space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">TOTAL CLOUD COVER:</span>
                  <span className="text-slate-200 font-bold">{weather.cloud_cover_pct}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div
                    className={`h-full ${weather.cloud_cover_pct < 20 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    style={{ width: `${weather.cloud_cover_pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 pt-0.5">
                  <span>OPTICAL VIABILITY:</span>
                  <span className="text-emerald-400 font-bold">{weather.satellite_viability.viability_grade}</span>
                </div>
              </div>

              {/* Barometer & Moisture */}
              <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                <div className="p-1 rounded bg-[#070A11] border border-[#1E293B]">
                  <span className="text-slate-500">RAIN:</span>
                  <span className="text-slate-200 font-bold ml-1">{weather.precipitation_mm} mm</span>
                </div>
                <div className="p-1 rounded bg-[#070A11] border border-[#1E293B]">
                  <span className="text-slate-500">PRESSURE:</span>
                  <span className="text-slate-200 font-bold ml-1">{weather.surface_pressure_hpa} hPa</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-center py-2">Atmospheric telemetry unavailable.</div>
          )}
        </div>

        {/* Mission Dossier & Export Actions */}
        <div className="space-y-1.5 pt-1 border-t border-[#1E293B]">
          <button
            onClick={handleExportPdfReport}
            disabled={downloadingPdf}
            className="w-full py-1.5 px-2.5 rounded bg-[#161F30] hover:bg-[#1E293B] text-slate-200 border border-[#1E293B] text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
          >
            <Download className="w-3 h-3 text-cyan-400" />
            <span>{downloadingPdf ? 'COMPILING PDF DOSSIER...' : 'EXPORT PDF INTELLIGENCE DOSSIER'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
