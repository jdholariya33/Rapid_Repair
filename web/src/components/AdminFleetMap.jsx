import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Compass, MapPin, Layers, Crosshair, ZoomIn, ZoomOut, 
  Shield, AlertOctagon, Phone, User, Activity, CheckCircle2, Radio, ExternalLink
} from 'lucide-react';

export const AdminFleetMap = ({
  workers = {},
  activeWorkerId,
  onSelectWorker
}) => {
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markerLayersRef = useRef({});
  const polylineLayersRef = useRef([]);

  const [mapTheme, setMapTheme] = useState('dark'); // 'dark' | 'satellite' | 'street'
  const [centerCoords, setCenterCoords] = useState([23.0305, 72.5075]); // Ahmedabad Hub

  // Try to obtain real browser GPS for realistic positioning
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          if (latitude && longitude) {
            setCenterCoords([latitude, longitude]);
          }
        },
        () => {},
        { timeout: 4000, enableHighAccuracy: true }
      );
    }
  }, []);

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

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: centerCoords,
        zoom: 13,
        zoomControl: false,
        attributionControl: false
      });

      leafletMapRef.current = map;
      tileLayerRef.current = getTileLayer(mapTheme).addTo(map);

      // Invalidation timeouts to ensure clean rendering
      const t1 = setTimeout(() => { if (map) map.invalidateSize(); }, 60);
      const t2 = setTimeout(() => { if (map) map.invalidateSize(); }, 200);
      const t3 = setTimeout(() => { if (map) map.invalidateSize(); }, 600);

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
  }, []);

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

  // Update Fleet Markers & Routes
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    // Clear old markers
    Object.values(markerLayersRef.current).forEach(m => map.removeLayer(m));
    markerLayersRef.current = {};

    // Clear old polylines
    polylineLayersRef.current.forEach(p => map.removeLayer(p));
    polylineLayersRef.current = [];

    // Convert workers object or array to standard list
    const fleetList = Object.entries(workers || {}).map(([key, val]) => {
      const isSos = val.status?.toLowerCase().includes('sos') || val.isSos;
      const isInRoute = val.status?.toLowerCase().includes('route');
      const isOnSite = val.status?.toLowerCase().includes('site');

      const color = val.color || (isSos ? '#dc2626' : isInRoute ? '#f97316' : isOnSite ? '#ef4444' : '#10b981');
      const iconEmoji = isSos ? '🚨' : isInRoute ? '🛵' : isOnSite ? '🔧' : '⚡';

      return {
        id: key,
        name: val.name || 'Specialist Technician',
        specialty: val.specialty || 'General Maintenance',
        status: val.status || 'AVAILABLE',
        statusText: (val.status || 'AVAILABLE').toUpperCase(),
        color,
        iconEmoji,
        lat: val.lat || centerCoords[0],
        lng: val.lng || centerCoords[1],
        targetLat: val.targetLat,
        targetLng: val.targetLng,
        targetCustomer: val.customer,
        contact: val.contact || '+91 98765 43210',
        speed: isInRoute ? '32 km/h' : '0 km/h',
        isSos
      };
    });

    fleetList.forEach(worker => {
      const isSelected = activeWorkerId === worker.id;

      const markerHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); cursor: pointer;">
          <div style="position: relative;">
            ${worker.isSos ? '<span style="position: absolute; inset: -8px; border-radius: 9999px; background: rgba(220,38,38,0.55); animation: ping 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>' : ''}
            <div style="width: ${isSelected ? '38px' : '32px'}; height: ${isSelected ? '38px' : '32px'}; border-radius: 12px; background: ${worker.color}; border: ${isSelected ? '3px solid white' : '2px solid rgba(255,255,255,0.9)'}; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px ${worker.isSos ? 'rgba(220,38,38,0.85)' : 'rgba(0,0,0,0.6)'}; transition: all 0.2s;">
              <span style="font-size: ${isSelected ? '16px' : '14px'}; color: white;">${worker.iconEmoji}</span>
            </div>
          </div>
          <div style="background: rgba(10,15,28,0.95); border: 1.5px solid ${worker.color}; padding: 1.5px 7px; border-radius: 9999px; margin-top: 3px; box-shadow: 0 4px 12px rgba(0,0,0,0.8); white-space: nowrap;">
            <p style="font-size: 9px; font-weight: 800; color: white; margin: 0; font-family: sans-serif;">${worker.name}</p>
          </div>
        </div>
      `;

      const marker = L.marker([worker.lat, worker.lng], {
        icon: L.divIcon({ className: 'admin-fleet-pin', html: markerHtml, iconSize: [0, 0] })
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: sans-serif; padding: 6px; color: #111; min-width: 180px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <strong style="font-size: 13px; color: #111;">${worker.name}</strong>
            <span style="font-size: 9px; padding: 1px 6px; border-radius: 4px; font-weight: 800; background: ${worker.color}; color: white;">${worker.statusText}</span>
          </div>
          <p style="margin: 0; font-size: 11px; color: #555;">Specialty: <strong>${worker.specialty}</strong></p>
          <p style="margin: 0; font-size: 11px; color: #555;">Live Speed: <strong>${worker.speed}</strong></p>
          ${worker.targetCustomer ? `<p style="margin: 0; font-size: 10px; color: #1e40af; margin-top: 2px;">Target: <strong>${worker.targetCustomer}</strong></p>` : ''}
          <button 
            id="btn-fleet-select-${worker.id}"
            style="width: 100%; background: #0f172a; color: white; border: 1px solid #334155; padding: 5px 0; border-radius: 6px; font-weight: 700; font-size: 10px; cursor: pointer; margin-top: 6px;"
          >
            Inspect Fleet Telemetry →
          </button>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectWorker) onSelectWorker(worker.id);
      });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-fleet-select-${worker.id}`);
        if (btn) {
          btn.onclick = () => {
            if (onSelectWorker) onSelectWorker(worker.id);
          };
        }
      });

      markerLayersRef.current[worker.id] = marker;

      // Draw route path if target exists
      if (worker.targetLat && worker.targetLng) {
        const poly = L.polyline([[worker.lat, worker.lng], [worker.targetLat, worker.targetLng]], {
          color: worker.color,
          weight: 3,
          opacity: 0.85,
          dashArray: '6, 8'
        }).addTo(map);
        polylineLayersRef.current.push(poly);
      }
    });

    // Fit bounds if multiple markers exist
    if (fleetList.length > 0) {
      const group = new L.featureGroup(Object.values(markerLayersRef.current));
      map.fitBounds(group.getBounds().pad(0.25), { maxZoom: 14 });
    }

  }, [workers, activeWorkerId, onSelectWorker, centerCoords]);

  // Fly to selected worker if activeWorkerId changes
  useEffect(() => {
    if (!leafletMapRef.current || !activeWorkerId) return;
    const workerMarker = markerLayersRef.current[activeWorkerId];
    if (workerMarker) {
      const latlng = workerMarker.getLatLng();
      leafletMapRef.current.flyTo(latlng, 15, { animate: true, duration: 0.8 });
      workerMarker.openPopup();
    }
  }, [activeWorkerId]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-zinc-800 bg-black min-h-[420px]">
      
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full z-0 min-h-[420px]" />

      {/* TOP BAR OVERLAY */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        
        {/* Fleet Live Count Badge */}
        <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-zinc-750 px-3 py-1.5 rounded-xl flex items-center gap-2.5 text-[10px] font-mono shadow-lg text-zinc-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-bold text-white uppercase tracking-wider">Geospatial Fleet Radar</span>
          <span className="text-zinc-500">|</span>
          <span className="text-emerald-400 font-bold">🟢 Idle</span>
          <span className="text-orange-400 font-bold">🟠 In-Route</span>
          <span className="text-red-400 font-bold">🔴 On-Site</span>
          <span className="text-red-500 font-bold animate-pulse">🚨 SOS Alert</span>
        </div>

        {/* Theme Switcher & Recenter */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="bg-black/85 backdrop-blur-md border border-zinc-750 p-1 rounded-xl flex items-center gap-1 shadow-lg text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setMapTheme('dark')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'dark' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              Dark
            </button>
            <button
              type="button"
              onClick={() => setMapTheme('satellite')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'satellite' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setMapTheme('street')}
              className={`px-2 py-1 rounded-lg transition cursor-pointer ${mapTheme === 'street' ? 'bg-crimson text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              Street
            </button>
          </div>

          <button
            type="button"
            onClick={() => leafletMapRef.current && leafletMapRef.current.flyTo(centerCoords, 13)}
            className="w-8 h-8 rounded-xl bg-black/85 backdrop-blur-md border border-zinc-750 hover:border-crimson text-zinc-300 hover:text-white flex items-center justify-center transition shadow-lg cursor-pointer"
            title="Recenter Live Dispatch Map"
          >
            <Crosshair className="w-4 h-4 text-emerald-400" />
          </button>
        </div>

      </div>

      {/* BOTTOM OVERLAY: MAP MARKERS GUIDE */}
      <div className="absolute bottom-3 left-3 z-20 pointer-events-none">
        <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-zinc-800 p-2.5 rounded-xl flex items-center gap-3 text-[10px] shadow-lg">
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> <span className="text-zinc-300">Available</span></div>
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500" /> <span className="text-zinc-300">In-Route</span></div>
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" /> <span className="text-zinc-300">On-Site</span></div>
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-600 animate-ping" /> <span className="text-red-400 font-bold">Safety SOS</span></div>
        </div>
      </div>

    </div>
  );
};
