import type { ModalInstance, ModalOpenOptions } from './modal.types';

let instances: ModalInstance[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function subscribeModalStore(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => listeners.delete(onStoreChange);
}

export function getModalSnapshot(): ModalInstance[] {
  return instances;
}

export function openModal(options: ModalOpenOptions): { destroy: () => void; id: string } {
  const id = crypto.randomUUID();

  const destroy = () => {
    const existed = instances.some((item) => item.id === id);
    if (!existed) return;
    instances = instances.filter((item) => item.id !== id);
    emit();
    options.onClose?.();
  };

  instances = [...instances, { id, options, destroy }];
  emit();

  return { destroy, id };
}

export function destroyAllModals() {
  if (instances.length === 0) return;
  instances = [];
  emit();
}

export type { ModalOpenOptions, ModalInstance } from './modal.types';
