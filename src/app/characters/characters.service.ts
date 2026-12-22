import { ApiService, apiService } from '../api/api.service';
import {
  Character,
  CharacterCompact,
  CharacterPatch,
  CreateInventoryItem,
  InventoryAdditionResult,
  UpdateInventoryItem,
} from './characters.model';
export class CharactersService {
  constructor(private api: ApiService = apiService) {}
  getAll(options: { compact: true }, signal?: AbortSignal): Promise<CharacterCompact[]>;
  getAll(options?: { compact?: false }, signal?: AbortSignal): Promise<Character[]>;
  getAll(
    options?: { compact?: boolean },
    signal?: AbortSignal,
  ): Promise<Character[] | CharacterCompact[]>;
  getAll(
    options?: { compact?: boolean },
    signal?: AbortSignal,
  ): Promise<Character[] | CharacterCompact[]> {
    return this.api.request(`/characters${options?.compact ? '?compact=true' : ''}`, { signal });
  }
  patch(id: string, changes: CharacterPatch): Promise<void> {
    return this.api.request(`/characters/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: changes,
    });
  }
  addInventoryItem(id: string, item: CreateInventoryItem): Promise<InventoryAdditionResult> {
    return this.api.request(`/characters/${encodeURIComponent(id)}/inventory`, {
      method: 'POST',
      body: item,
      expectedSuccess: { status: 201, body: 'json' },
    });
  }
  updateInventoryItem(id: string, itemId: string, changes: UpdateInventoryItem): Promise<void> {
    return this.api.request(
      `/characters/${encodeURIComponent(id)}/inventory/${encodeURIComponent(itemId)}`,
      { method: 'PATCH', body: changes, expectedSuccess: { status: 200, body: 'empty' } },
    );
  }
  deleteInventoryItem(id: string, itemId: string): Promise<void> {
    return this.api.request(
      `/characters/${encodeURIComponent(id)}/inventory/${encodeURIComponent(itemId)}`,
      { method: 'DELETE', expectedSuccess: { status: 200, body: 'empty' } },
    );
  }
  get(id: string, signal?: AbortSignal): Promise<Character> {
    return this.api.request(`/characters/${encodeURIComponent(id)}`, { signal });
  }
}
export const charactersService = new CharactersService();
