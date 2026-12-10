export type HotspotId = string;

/** Tracks which required hotspots of a scene the guest has already opened. */
export class HotspotChecklist {
  private readonly seen = new Set<HotspotId>();

  constructor(private readonly required: readonly HotspotId[]) {}

  markSeen(id: HotspotId): void {
    this.seen.add(id);
  }

  hasSeen(id: HotspotId): boolean {
    return this.seen.has(id);
  }

  get isComplete(): boolean {
    return this.required.every((id) => this.seen.has(id));
  }

  get pending(): HotspotId[] {
    return this.required.filter((id) => !this.seen.has(id));
  }
}
