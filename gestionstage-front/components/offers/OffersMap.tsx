'use client';

import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import Avatar from '@/components/ui/Avatar';
import { catalogueQuery, withQuery } from './offers';



// Custom marker icon (Mapbox-like style)
const customIcon = new L.DivIcon({
  className: 'custom-leaflet-marker',
  html: `<div style="background-color: #5644D0; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 8px rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; transition: transform 0.2s;"><div style="background-color: white; width: 8px; height: 8px; border-radius: 50%;"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const MOROCCAN_CITIES: Record<string, [number, number]> = {
  'Casablanca': [33.5731, -7.5898],
  'Rabat': [34.0209, -6.8416],
  'Marrakech': [31.6295, -7.9811],
  'Agadir': [30.4278, -9.5981],
  'Tanger': [35.7595, -5.8340],
  'Fes': [34.0331, -5.0003],
  'Fès': [34.0331, -5.0003],
  'Meknes': [33.8935, -5.5328],
  'Meknès': [33.8935, -5.5328],
  'Oujda': [34.6814, -1.9086],
  'Kenitra': [34.2541, -6.5890],
  'Kénitra': [34.2541, -6.5890],
  'Tetouan': [35.5785, -5.3684],
  'Tétouan': [35.5785, -5.3684],
  'Safi': [32.2994, -9.2372],
  'El Jadida': [33.2316, -8.5007],
};

type Point = [number, number];
type MapOffer = {
  id: number;
  titre: string;
  localisation: string;
  duree: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  entreprise?: {nom: string; photo?: string};
};
type Group = { position: Point; offers: MapOffer[] };

function point(latitude: unknown, longitude: unknown): Point | undefined {
  if (latitude == null || longitude == null || latitude === '' || longitude === '') return;
  const lat = Number(latitude), lng = Number(longitude);
  if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return [lat, lng];
}

function fitPoint(offer: MapOffer): Point | undefined {
  const exact = point(offer.latitude, offer.longitude);
  if (exact) return exact;
  const location = offer.localisation?.toLowerCase();
  return Object.entries(MOROCCAN_CITIES).find(([city]) => location?.includes(city.toLowerCase()))?.[1];
}

function MapBounds({groups}: {groups: Group[]}) {
  const map = useMap();
  useEffect(() => {
    if (groups.length) map.fitBounds(groups.map(group => group.position), {maxZoom: 12, padding: [24, 24]});
  }, [map, groups]);
  return null;
}

export default function OffersMap({ offers }: { offers: MapOffer[] }) {
  const catalogue = usePathname().startsWith('/etudiant/') ? '/etudiant/offres' : '/offres';
  const query = catalogueQuery(useSearchParams());
  const [resolved, setResolved] = useState<Record<string, Point>>({});

  useEffect(() => {
    const request = new AbortController();
    const names = new Set(offers.filter(o => !fitPoint(o)).map(o => o.localisation).filter(Boolean));
    names.forEach(async name => {
      try {
        const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' +
          encodeURIComponent(name) + '&count=1&format=json', {signal: request.signal});
        if (!res.ok) return;
        const result = (await res.json()).results?.[0];
        const position = point(result?.latitude, result?.longitude);
        if (position && !request.signal.aborted) setResolved(prev => ({...prev, [name]: position}));
      } catch {
        // The list remains available when a location cannot be geocoded.
      }
    });
    return () => request.abort();
  }, [offers]);

  const groups = useMemo(() => {
    const byPosition = new Map<string, Group>();
    for (const offer of offers) {
      const position = fitPoint(offer) ?? resolved[offer.localisation];
      if (!Array.isArray(position)) continue;
      const key = position.join(',');
      const group = byPosition.get(key);
      if (group) group.offers.push(offer);
      else byPosition.set(key, {position, offers: [offer]});
    }
    return Array.from(byPosition.values());
  }, [offers, resolved]);

  const missing = offers.length - groups.reduce((total, group) => total + group.offers.length, 0);

  return (
    <div role="region" aria-label="Localisation des stages" className="h-[600px] max-h-[75dvh] w-full rounded-2xl overflow-hidden shadow-xl border border-outline-variant/30 relative z-10 group">
      {missing > 0 && <p role="status" className="absolute bottom-6 left-3 right-3 z-[500] rounded-lg bg-surface-container-lowest p-2 text-sm">
        {missing} {missing === 1 ? 'offre sans position, disponible' : 'offres sans position, disponibles'} en vue liste.
      </p>}
      <MapContainer center={[31.7917, -7.0926]} zoom={6} scrollWheelZoom={true} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapBounds groups={groups} />
        {groups.map(group => {
          const title = group.offers.length === 1 ? group.offers[0].titre :
            group.offers.length + ' offres · ' + group.offers[0].localisation;
          return (
            <Marker key={group.position.join(',')} position={group.position} icon={customIcon} title={title}>
              <Popup className="custom-popup" maxHeight={280} maxWidth={250}>
                {group.offers.map(offer => (
                <div key={offer.id} className="p-1 max-w-[260px] mb-3 last:mb-0">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar name={offer.entreprise?.nom || "Stage"} photo={offer.entreprise?.photo} className="w-12 h-12 rounded-xl object-cover shadow-sm bg-white" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-extrabold text-sm leading-tight text-slate-800 line-clamp-2 mb-1">{offer.titre}</h4>
                      <p className="text-xs text-primary font-bold line-clamp-1">{offer.entreprise?.nom || 'Entreprise'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {offer.localisation && (
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">📍 {offer.localisation}</span>
                    )}
                    {offer.duree && (
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">⏱️ {offer.duree} mois</span>
                    )}
                  </div>
                  <Link 
                    aria-label={"Voir " + offer.titre} href={withQuery(catalogue + "/" + offer.id, query)} 
                    className="block w-full bg-primary text-white text-center text-xs py-2.5 rounded-xl font-bold hover:bg-primary/90 transition-colors shadow-md"
                  >
                    Voir l'offre
                  </Link>
                </div>
                ))}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          padding: 4px;
        }
        .leaflet-popup-content {
          margin: 10px;
          line-height: 1.4;
        }
        .leaflet-container a.leaflet-popup-close-button {
          padding: 6px;
          color: #94a3b8;
          font-size: 18px;
        }
        .leaflet-container a.leaflet-popup-close-button:hover {
          color: #0f172a;
        }
        .custom-leaflet-marker:hover > div {
          transform: scale(1.2);
        }
      `}</style>
    </div>
  );
}
