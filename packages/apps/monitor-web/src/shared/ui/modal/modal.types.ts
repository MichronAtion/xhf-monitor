import type { ReactNode } from 'react';

export type ModalBaseProps = {
  title?: ReactNode;
  width?: number | string;
  onClose?: () => void;
  maskClosable?: boolean;
  zIndex?: number;
};

export type ModalOpenOptions = ModalBaseProps & {
  /** 支持 render prop，便于拿到 destroy 且无需闭包绕路 */
  content?: ReactNode | ((api: { destroy: () => void; id: string }) => ReactNode);
};

export type ModalInstance = {
  id: string;
  options: ModalOpenOptions;
  destroy: () => void;
};
