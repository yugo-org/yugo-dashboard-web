import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of, tap } from 'rxjs';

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

@Injectable({ providedIn: 'root' })
export class PlaceSearchService {
  private readonly _http = inject(HttpClient);
  private readonly _base = 'https://nominatim.openstreetmap.org/search';
  private readonly _cache = new Map<string, PlaceSearchResult[]>();

  searchPlaces(query: string): Observable<PlaceSearchResult[]> {
    const normalizedQuery = query.trim().replace(/\s+/g, ' ');
    const cacheKey = normalizedQuery.toLowerCase();
    const cached = this._cache.get(cacheKey);
    if (cached) return of(cached);

    return this._http
      .get<PlaceSearchResult[]>(this._base, {
        params: {
          q: normalizedQuery,
          format: 'jsonv2',
          addressdetails: '1',
          'accept-language': 'en,ne',
          countrycodes: 'np',
          limit: '8',
          bounded: '0',
        },
      })
      .pipe(tap((results) => this._cache.set(cacheKey, results)));
  }
}
