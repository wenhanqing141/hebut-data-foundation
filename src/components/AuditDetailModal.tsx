import { Close } from "@icon-park/react";
import { Modal, Typography } from "antd";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

type AuditDetailModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function AuditDetailModal({ open, title, onClose, children }: AuditDetailModalProps) {
  return (
    <Modal
      open={open}
      width={800}
      centered
      className="audit-detail-modal access-register-modal"
      title={title}
      closeIcon={<Close size={20} />}
      footer={null}
      onCancel={onClose}
    >
      {open && <AuditDetailBody>{children}</AuditDetailBody>}
    </Modal>
  );
}

export function AuditDetailBody({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ y: 0, scrollTop: 0 });
  const [thumb, setThumb] = useState({ height: 0, offset: 0 });

  useLayoutEffect(() => {
    const container = scrollRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const update = () => {
      const track = container.clientHeight - 8;
      const range = container.scrollHeight - container.clientHeight;
      if (track <= 0 || range <= 1) {
        setThumb({ height: 0, offset: 0 });
        return;
      }
      const height = Math.max(24, track * container.clientHeight / container.scrollHeight);
      setThumb({ height, offset: (track - height) * container.scrollTop / range });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(content);
    container.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="access-register-form-viewport">
      <div ref={scrollRef} className="access-register-form-scroll audit-detail-scroll">
        <div ref={contentRef} className="audit-detail-content">{children}</div>
      </div>
      {thumb.height > 0 && (
        <div className="access-register-floating-scrollbar" aria-hidden="true">
          <div
            className="access-register-floating-scrollbar-thumb"
            style={{ height: thumb.height, transform: `translateY(${thumb.offset}px)` }}
            onPointerDown={(event) => {
              if (event.button !== 0 || !scrollRef.current) return;
              event.preventDefault();
              dragRef.current = { y: event.clientY, scrollTop: scrollRef.current.scrollTop };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const container = scrollRef.current;
              if (!container || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const travel = container.clientHeight - 8 - thumb.height;
              if (travel <= 0) return;
              const delta = (event.clientY - dragRef.current.y) / travel;
              container.scrollTop = dragRef.current.scrollTop + delta * (container.scrollHeight - container.clientHeight);
            }}
          />
        </div>
      )}
    </div>
  );
}

type SummaryItem = {
  icon: typeof Close;
  label: string;
  value: ReactNode;
};

export function AuditDetailSummary({ items }: { items: SummaryItem[] }) {
  return (
    <div className="audit-detail-summary">
      {items.map(({ icon: Icon, label, value }) => (
        <div className="audit-detail-summary-item" key={label}>
          <span className="audit-detail-summary-label"><Icon size={16} aria-hidden="true" />{label}：</span>
          <span className="audit-detail-summary-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

type AuditDetailListProps = {
  title: string;
  meta: ReactNode;
  columns: [string, string];
  children: ReactNode;
};

export function AuditDetailList({ title, meta, columns, children }: AuditDetailListProps) {
  return (
    <>
      <div className="audit-detail-heading">
        <Typography.Text strong>{title}</Typography.Text>
        <span className="authorization-detail-heading-divider" aria-hidden="true" />
        {meta}
      </div>
      <div className="audit-record-list">
        <div className="audit-record-header">
          {columns.map((label) => <span key={label}>{label}</span>)}
        </div>
        {children}
      </div>
    </>
  );
}
