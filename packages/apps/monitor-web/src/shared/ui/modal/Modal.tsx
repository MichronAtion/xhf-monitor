import type { ReactNode } from 'react';
import { ModalPanel } from './ModalPanel';
import { openModal } from './modalStore';
import type { ModalBaseProps } from './modal.types';

export type { ModalBaseProps, ModalOpenOptions } from './modal.types';
export type { ModalPanelProps } from './ModalPanel';
export { ModalHolder } from './ModalHolder';
export { ModalPanel } from './ModalPanel';

export type ModalProps = ModalBaseProps & {
  open: boolean;
  children?: ReactNode;
};

function Modal({ open, onClose, title, children, ...rest }: ModalProps) {
  return (
    <ModalPanel open={open} title={title} onClose={onClose} {...rest}>
      {children}
    </ModalPanel>
  );
}

type ModalComponent = typeof Modal & {
  open: typeof openModal;
};

(Modal as ModalComponent).open = openModal;

export default Modal as ModalComponent;
