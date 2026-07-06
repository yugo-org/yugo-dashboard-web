import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PlaceSearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  class?: string;
  importance?: number;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

// Shape returned by our backend places proxy (Baato + OSM fallback).
interface ProxyPlace {
  placeId: number | null;
  name: string;
  address: string | null;
  lat: number | null;
  lon: number | null;
}

function toResult(p: ProxyPlace): PlaceSearchResult {
  return {
    place_id: p.placeId ?? 0,
    display_name: p.address ? `${p.name}, ${p.address}` : p.name,
    lat: p.lat != null ? String(p.lat) : '',
    lon: p.lon != null ? String(p.lon) : '',
  };
}

@Injectable({ providedIn: 'root' })
export class PlaceSearchService {
  private readonly _http = inject(HttpClient);
  // Our own proxy — keeps the Baato key server-side; falls back to OSM there too.
  private readonly _base = `${environment.apiBase}/api/v1/places`;
  private readonly _cache = new Map<string, PlaceSearchResult[]>();

  searchPlaces(query: string): Observable<PlaceSearchResult[]> {
    const normalizedQuery = query.trim().replace(/\s+/g, ' ');
    const cacheKey = normalizedQuery.toLowerCase();
    const cached = this._cache.get(cacheKey);
    if (cached) return of(cached);

    return this._http
      .get<ProxyPlace[]>(`${this._base}/search`, { params: { q: normalizedQuery } })
      .pipe(
        map((results) => (results ?? []).map(toResult)),
        tap((results) => this._cache.set(cacheKey, results)),
      );
  }

  /**
   * Resolve a proxy place to coordinates. Baato search results carry no coords —
   * call this when the user picks one. Returns [lat, lon] or null.
   */
  resolvePlace(placeId: number): Observable<[number, number] | null> {
    return this._http
      .get<ProxyPlace>(`${this._base}/resolve`, { params: { placeId } })
      .pipe(map((p) => (p && p.lat != null && p.lon != null ? [p.lat, p.lon] : null)));
  }

  /** Human-readable name for a coordinate (reverse geocode), or null. */
  reverseGeocode(lat: number, lon: number): Observable<string | null> {
    return this._http
      .get<ProxyPlace>(`${this._base}/reverse`, { params: { lat, lon } })
      .pipe(
        map((p) => (p?.name ?? null)),
        catchError(() => of(null)),
      );
  }

  /** Foot-routed polyline [[lat,lon],...] for a walk leg (Baato foot, OSRM fallback server-side). */
  getWalkPath(fromLat: number, fromLon: number, toLat: number, toLon: number): Observable<[number, number][]> {
    return this._http
      .get<[number, number][]>(`${this._base}/walk`, { params: { fromLat, fromLon, toLat, toLon } })
      .pipe(
        map((pts) => pts ?? []),
        catchError(() => of([])),
      );
  }
}
