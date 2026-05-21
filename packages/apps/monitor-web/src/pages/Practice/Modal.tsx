import { createPortal } from "react-dom";
export default function Modal() {
  const modal = <div>Modal</div>;
  const modalPortal = createPortal(modal, document.body);
  return modalPortal;
}