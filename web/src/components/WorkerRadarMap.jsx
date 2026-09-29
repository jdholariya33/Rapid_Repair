import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Compass, MapPin, Layers, Crosshair, ZoomIn, ZoomOut, 
  Zap, Radio, Sparkles, Navigation, CheckCircle2, AlertCircle, Maximize2
} from 'lucide-react';
import { getPendingRequestsForRadar } from '../utils/syncHub';

export const WorkerRadarMap = ({
  centerCoords = [23.0450, 72.5220],
  serviceRadius = 15,
  isMini = false,
  dutyStatus = 'ONLINE',
  servicesOffered = {},
  workerName = 'Kirtan Mehta',
  onOpenFullRadar,
  onAcceptJob
}) => {
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const workerMarkerRef = useRef(null);
  const requestMarkersRef = useRef([]);

  const [mapTheme, setMapTheme] = useState('dark'); // 'dark' | 'satellite' | 'street'
  const [liveCoords, setLiveCoords] = useState(centerCoords);
  const [isLocating, setIsLocating] = useState(false);
  const [pendingJobs, setPendingJobs] = useState([]);

  // Tile layer helper
  const getTileLayer = (theme) => {
    if (theme === 'satellite') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: '© Esri World Imagery'
      });
    }
    if (theme === 'street') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: '© Esri StreetMap'
      });
    }
    // High-performance Dark Mode (Esri Dark Gray Canvas - No API Key Required)
    const baseDark = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      maxNativeZoom: 16,
      attribution: '© Esri Dark Canvas'
    });
    const refDark = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      maxNativeZoom: 16,
      attribution: '© Esri Dark Labels'
    });
    return L.layerGroup([baseDark, refDark]);
  };

  // Fetch pending jobs
  const refreshPendingJobs = () => {
    try {
      const jobs = getPendingRequestsForRadar({ servicesOffered, serviceRadius });
      setPendingJobs(jobs);
    } catch (e) {
      setPendingJobs([]);
    }
  };

  useEffect(() => {
    refreshPendingJobs();
    const interval = setInterval(refreshPendingJobs, 3000);
    return () => clearInterval(interval);
  }, [servicesOffered, serviceRadius]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: liveCoords,
        zoom: isMini ? 13 : 14,
        zoomControl: false,
        attributionControl: false
      });

      leafletMapRef.current = map;
      tileLayerRef.current = getTileLayer(mapTheme).addTo(map);

      // Staggered size invalidation
      const t1 = setTimeout(() => { if (map) map.invalidateSize(); }, 60);
      const t2 = setTimeout(() => { if (map) map.invalidateSize(); }, 200);
      const t3 = setTimeout(() => { if (map) map.invalidateSize(); }, 600);

      // ResizeObserver
      let resizeObserver = null;
      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          if (leafletMapRef.current) {
            leafletMapRef.current.invalidateSize();
          }
        });
        resizeObserver.observe(mapContainerRef.current);
      }

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        if (resizeObserver) resizeObserver.disconnect();
        if (leafletMapRef.current) {
          leafletMapRef.current.remove();
          leafletMapRef.current = null;
        }
      };
    }
  }, [isMini]);

  // Update Theme
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    tileLayerRef.current = getTileLayer(mapTheme).addTo(map);
    map.invalidateSize();
  }, [mapTheme]);

  // Update Worker Marker & Radius Circle
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    // 1. Worker Marker
    if (workerMarkerRef.current) {
      map.removeLayer(workerMarkerRef.current);
    }

    const isOnline = dutyStatus === 'ONLINE';
    const workerHtml = `
      <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); pointer-events: auto;">
        <div style="position: relative;">
          ${isOnline ? '<span style="position: absolute; inset: -10px; border-radius: 9999px; background: rgba(213,0,0,0.35); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>' : ''}
          <div style="width: 36px; height: 36px; border-radius: 12px; background: #0f172a; border: 2.5px solid ${isOnline ? '#ef4444' : '#71717a'}; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px ${isOnline ? 'rgba(239,68,68,0.6)' : 'rgba(0,0,0,0.5)'}; color: white; font-weight: 900; font-size: 13px;">
            ⚡
          </div>
        </div>
        <div style="background: rgba(10,15,28,0.95); border: 1.5px solid ${isOnline ? '#ef4444' : '#71717a'}; padding: 2px 8px; border-radius: 9999px; margin-top: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.8); white-space: nowrap;">
          <p style="font-size: 10px; font-weight: 800; color: white; margin: 0; font-family: sans-serif;">${workerName} (You)</p>
        </div>
      </div>
    `;

    workerMarkerRef.current = L.marker(liveCoords, {
      icon: L.divIcon({ className: 'worker-radar-center-pin', html: workerHtml, iconSize: [0, 0] })
    }).addTo(map);

    workerMarkerRef.current.bindPopup(`
      <div style="font-family: sans-serif; padding: 4px; color: #111;">
        <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 800;">📍 Specialist Station</h4>
        <p style="margin: 0; font-size: 11px; color: #555;">Status: <strong>${dutyStatus}</strong></p>
        <p style="margin: 0; font-size: 11px; color: #555;">GPS: ${liveCoords[0].toFixed(4)}° N, ${liveCoords[1].toFixed(4)}° E</p>
        <p style="margin: 0; font-size: 11px; color: #555;">Operational Radius: <strong>${serviceRadius} km</strong></p>
      </div>
    `);

    // 2. Radar Radius Coverage Circle
    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
    }

    const radiusMeters = (parseFloat(serviceRadius) || 15) * 1000;
    radiusCircleRef.current = L.circle(liveCoords, {
      radius: radiusMeters,
      color: isOnline ? '#d50000' : '#71717a',
      weight: 1.5,
      opacity: 0.7,
      fillColor: isOnline ? '#d50000' : '#52525b',
      fillOpacity: isOnline ? 0.08 : 0.03,
      dashArray: '4, 8'
    }).addTo(map);

  }, [liveCoords, dutyStatus, serviceRadius, workerName]);

  // Update Pending Customer Request Markers
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    // Clear old request markers
    requestMarkersRef.current.forEach(m => map.removeLayer(m));
    requestMarkersRef.current = [];

    // Fallback simulated points if no pending requests yet
    const displayJobs = pendingJobs.length > 0 ? pendingJobs : [
      {
        bookingId: 'RR-REQ-101',
        customerName: 'Sanjay M.',
        category: 'Electrical Repair',
        address: 'Bodakdev, Ahmedabad',
        coords: [liveCoords[0] + 0.012, liveCoords[1] - 0.014],
        distanceKm: 1.8,
        baseCharge: 450
      },
      {
        bookingId: 'RR-REQ-102',
        customerName: 'Pooja R.',
        category: 'AC Service & Repair',
        address: 'Vastrapur, Ahmedabad',
        coords: [liveCoords[0] - 0.018, liveCoords[1] + 0.019],
        distanceKm: 3.2,
        baseCharge: 650
      }
    ];

    displayJobs.forEach((job) => {
      const jCoords = job.coords || [
        liveCoords[0] + (Math.sin(job.bookingId?.charCodeAt(0) || 1) * 0.015),
        liveCoords[1] + (Math.cos(job.bookingId?.charCodeAt(0) || 1) * 0.015)
      ];

      const isElectrical = (job.category || '').toLowerCase().includes('electr');
      const isAC = (job.category || '').toLowerCase().includes('ac') || (job.category || '').toLowerCase().includes('cool');
      const iconSymbol = isElectrical ? '⚡' : isAC ? '❄️' : '🔧';
      const badgeBg = isElectrical ? '#f97316' : isAC ? '#06b6d4' : '#10b981';

      const jobHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); pointer-events: auto; cursor: pointer;">
          <div style="position: relative;">
            <span style="position: absolute; inset: -6px; border-radius: 9999px; background: ${badgeBg}; opacity: 0.4; animation: ping 1.8s infinite;"></span>
            <div style="width: 32px; height: 32px; border-radius: 10px; background: ${badgeBg}; border: 2px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.5); font-size: 14px;">
              ${iconSymbol}
            </div>
          </div>
          <div style="background: rgba(0,0,0,0.9); border: 1px solid rgba(255,255,255,0.2); padding: 1.5px 6px; border-radius: 9999px; margin-top: 3px; box-shadow: 0 2px 8px rgba(0,0,0,0.6); white-space: nowrap;">
            <p style="font-size: 9px; font-weight: 700; color: white; margin: 0; font-family: sans-serif;">${job.customerName || 'Customer'} (${job.distanceKm || 1.8} km)</p>
          </div>
        </div>
      `;

      const marker = L.marker(jCoords, {
        icon: L.divIcon({ className: 'pending-job-pin', html: jobHtml, iconSize: [0, 0] })
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: sans-serif; padding: 6px; color: #111; min-width: 170px;">
          <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 4px;">
            <span style="font-size: 14px;">${iconSymbol}</span>
            <strong style="font-size: 12px; color: #111;">${job.category || 'Emergency Service'}</strong>
          </div>
          <p style="margin: 0; font-size: 11px; color: #444;">Customer: <strong>${job.customerName || 'Customer'}</strong></p>
          <p style="margin: 0; font-size: 10px; color: #666;">📍 ${job.address || 'Ahmedabad, Gujarat'}</p>
          <p style="margin: 0; font-size: 11px; color: #16a34a; font-weight: 700; margin-top: 2px;">Distance: ${job.distanceKm || 1.8} km away</p>
          <p style="margin: 0 0 6px 0; font-size: 11px; color: #111; font-weight: 800;">Estimated Payout: ₹${job.baseCharge || 450}.00</p>
          <button 
            id="btn-accept-${job.bookingId}"
            style="width: 100%; background: #d50000; color: white; border: none; padding: 6px 0; border-radius: 8px; font-weight: 800; font-size: 11px; cursor: pointer;"
          >
            Accept Emergency Job →
          </button>
        </div>
      `);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-accept-${job.bookingId}`);
        if (btn) {
          btn.onclick = () => {
            if (onAcceptJob) {
              onAcceptJob(job);
            }
          };
        }
      });

      requestMarkersRef.current.push(marker);
    });

  }, [pendingJobs, liveCoords, onAcceptJob]);

  // Locate User GPS
  const handleLocateMe = () => {
    setIsLocating(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCoords = [pos.coords.latitude, pos.coords.longitude];
          setLiveCoords(newCoords);
          if (leafletMapRef.current) {
            leafletMapRef.current.flyTo(newCoords, isMini ? 13 : 15, { animate: true, duration: 1.2 });
          }
          setIsLocating(false);
        },
        () => {
          // Fallback to Ahmedabad station
          setLiveCoords(centerCoords);
          if (leafletMapRef.current) {
            leafletMapRef.current.flyTo(centerCoords, isMini ? 13 : 15);
          }
          setIsLocating(false);
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <div className={`relative w-full rounded-2xl overflow-hidden border border-zinc-800 bg-black ${isMini ? 'h-48' : 'h-[500px] shadow-2xl'}`}>
      
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Radar Sweep Effect Overlay */}
      {dutyStatus === 'ONLINE' && (
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center overflow-hidden opacity-30">
          <div className="w-[420px] h-[420px] rounded-full border border-crimson/30 relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-crimson/15 to-transparent animate-spin" style={{ animationDuration: '6s' }} />
          </div>
        </div>
      )}

      {/* TOP CONTROLS BAR */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        
        {/* Live GPS Telemetry Badge */}
        <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-zinc-750 px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] font-mono shadow-lg text-zinc-300">
          <span className={`w-2 h-2 rounded-full ${dutyStatus === 'ONLINE' ? 'bg-emerald-400 animate-ping' : 'bg-zinc-500'}`} />
          <span className="font-bold text-white uppercase">{dutyStatus === 'ONLINE' ? 'Live Radar Feed' : 'Offline'}</span>
          <span className="text-zinc-500">|</span>
          <span className="text-emerald-400 font-bold">{serviceRadius} KM Scan</span>
          <span className="text-zinc-500 hidden sm:inline">|</span>
          <span className="text-zinc-400 hidden sm:inline">{liveCoords[0].toFixed(4)}°N, {liveCoords[1].toFixed(4)}°E</span>
        </div>

        {/* Action Controls: Theme Switcher & Locate Button */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          
          {/* Map Layer Switcher */}
          <div className="bg-black/85 backdrop-blur-md border border-zinc-750 p-1 rounded-xl flex items-center gap-1 shadow-lg text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setMapTheme('dark')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'dark' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
              title="CartoDB Dark Canvas"
            >
              Dark
            </button>
            <button
              type="button"
              onClick={() => setMapTheme('satellite')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'satellite' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
              title="Esri Satellite Imagery"
            >
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setMapTheme('street')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'street' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
              title="Esri Street Map"
            >
              Street
            </button>
          </div>

          {/* Locate GPS Button */}
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="w-8 h-8 rounded-xl bg-black/85 backdrop-blur-md border border-zinc-750 hover:border-crimson text-zinc-300 hover:text-white flex items-center justify-center transition shadow-lg cursor-pointer"
            title="Recenter to My GPS Location"
          >
            <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin text-crimson' : 'text-emerald-400'}`} />
          </button>

          {/* Expand Full Radar Button (In Mini mode) */}
          {isMini && onOpenFullRadar && (
            <button
              type="button"
              onClick={onOpenFullRadar}
              className="w-8 h-8 rounded-xl bg-crimson hover:bg-crimson-light text-white flex items-center justify-center transition shadow-crimson-glow cursor-pointer"
              title="Open Full Geospatial Radar"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}

        </div>

      </div>

      {/* BOTTOM INFO BAR */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        
        <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-zinc-800 px-3 py-1.5 rounded-xl text-[10px] text-zinc-400 flex items-center gap-2 shadow-lg">
          <span className="text-white font-bold">📍 Active Dispatch Sector:</span>
          <span>Ahmedabad Central & S.G. Highway Hub</span>
        </div>

        {/* Zoom In/Out Buttons (Only on full map) */}
        {!isMini && (
          <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-zinc-750 rounded-xl flex flex-col p-0.5 shadow-lg">
            <button
              type="button"
              onClick={() => leafletMapRef.current && leafletMapRef.current.zoomIn()}
              className="p-1.5 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => leafletMapRef.current && leafletMapRef.current.zoomOut()}
              className="p-1.5 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer border-t border-zinc-800"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      </div>

    </div>
  );
};
