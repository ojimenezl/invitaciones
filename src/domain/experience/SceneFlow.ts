import { DomainError } from '../shared/DomainError';

export type SceneId = string;

export class SceneFlow {
  private constructor(private readonly order: readonly SceneId[]) {}

  static create(order: SceneId[]): SceneFlow {
    if (order.length === 0) throw new DomainError('La experiencia necesita al menos una escena');
    if (new Set(order).size !== order.length) throw new DomainError('Hay escenas repetidas en el recorrido');
    return new SceneFlow([...order]);
  }

  get first(): SceneId {
    return this.order[0];
  }

  get last(): SceneId {
    return this.order[this.order.length - 1];
  }

  next(current: SceneId): SceneId | null {
    const index = this.indexOf(current);
    return this.order[index + 1] ?? null;
  }

  isLast(current: SceneId): boolean {
    return current === this.last;
  }

  private indexOf(id: SceneId): number {
    const index = this.order.indexOf(id);
    if (index === -1) throw new DomainError(`La escena "${id}" no está en el recorrido`);
    return index;
  }
}
