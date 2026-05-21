import { useSyncExternalStore } from 'react';
import { ModalPanel } from './ModalPanel';
import { getModalSnapshot, subscribeModalStore } from './modalStore';

/** 挂在 App 根（RouterProvider 内），命令式 Modal.open 通过队列在此渲染，可共享 React Context */
export function ModalHolder() {
  const instances = useSyncExternalStore(subscribeModalStore, getModalSnapshot, getModalSnapshot);

  return instances.map((instance, index) => {
    const { id, options, destroy } = instance;
    const { content, title, width, maskClosable } = options;
    const api = { destroy, id };
    const body = typeof content === 'function' ? content(api) : content;

    return (
      <ModalPanel
        key={id}
        open
        title={title}
        width={width}
        maskClosable={maskClosable}
        onClose={destroy}
        zIndex={1000 + index}
      >
        {body}
      </ModalPanel>
    );
  });
}
