import { HttpClient } from '@angular/common/http';
import {
  Injectable,
  makeStateKey,
  TransferState,
} from '@angular/core';
import {
  Observable,
  of,
} from 'rxjs';

import { DaffioAssetFetchServiceInterface } from './service.interface';

@Injectable({ providedIn: 'root' })
export class DaffioAssetFetchBrowserService implements DaffioAssetFetchServiceInterface {
  constructor(
    private http: HttpClient,
    private transferState: TransferState,
  ) {}

  fetch<T = unknown>(path: string, key: string): Observable<T> {
    const cached = this.transferState.get<T | null>(makeStateKey<T>(key), null);
    if (cached !== null) {
      return of(cached);
    }
    return this.http.get<T>(path.replaceAll('//', '/'));
  }
}
