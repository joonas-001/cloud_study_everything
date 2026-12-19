import { useRef, type ComponentPropsWithRef, type MouseEvent } from "react";

function outside(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientX < box.left || event.clientX >= box.right ||
    event.clientY < box.top || event.clientY >= box.bottom;
}

export function ModalDialog(props: ComponentPropsWithRef<"dialog">) {
  const startedOutside = useRef(false);
  return <dialog {...props} closedby="any"
    onPointerDown={event => {
      // Older browsers need both ends of the gesture checked to avoid closing on a drag.
      startedOutside.current = !("closedBy" in event.currentTarget) && outside(event);
    }}
    onPointerCancel={() => { startedOutside.current = false; }}
    onClick={event => {
      const dismiss = startedOutside.current && outside(event);
      startedOutside.current = false;
      if (!dismiss) return;
      const dialog = event.currentTarget;
      if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
    }}
  />;
}
