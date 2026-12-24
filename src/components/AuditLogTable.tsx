import { Table, Tag, type TableColumnsType } from "antd";
import { useLayoutEffect, useRef, useState } from "react";
import type { LogResult } from "../data/auditLogs";
import { AccessTablePagination } from "./AccessTablePagination";
import { OverflowTooltip } from "./OverflowTooltip";

export function logText(value: string) {
  return <OverflowTooltip title={value} className="prototype-table-cell-text">{value}</OverflowTooltip>;
}

export function logMetadata(value: string) {
  return <OverflowTooltip title={value} className="prototype-table-cell-text audit-time-text">{value}</OverflowTooltip>;
}

export function resultTag(result: LogResult) {
  return <Tag className={`audit-result-tag ${result === "成功" ? "is-success" : "is-failed"}`}>{result}</Tag>;
}

type AuditLogTableProps<Row> = {
  rows: Row[];
  columns: TableColumnsType<Row>;
  currentPage: number;
  onPageChange: (page: number) => void;
};

export function AuditLogTable<Row extends { key: string }>({
  rows, columns, currentPage, onPageChange,
}: AuditLogTableProps<Row>) {
  const [pageSize, setPageSize] = useState(10);
  const pagedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const tableBodyRef = useRef<HTMLElement | null>(null);
  const [tableHeaderHeight, setTableHeaderHeight] = useState(50);
  const [tableBodyHeight, setTableBodyHeight] = useState(360);
  const [tableScrollbar, setTableScrollbar] = useState({ trackHeight: 0, thumbHeight: 0, thumbOffset: 0 });

  useLayoutEffect(() => {
    tableBodyRef.current?.scrollTo({ top: 0, left: 0 });
  }, [rows, currentPage, pageSize]);

  useLayoutEffect(() => {
    const container = tableScrollRef.current;
    const tableBody = container?.querySelector<HTMLElement>(".ant-table-body");
    if (!container || !tableBody) return;
    tableBodyRef.current = tableBody;

    const updateDimensions = () => {
      const headerHeight = container.querySelector<HTMLElement>(".ant-table-thead")?.getBoundingClientRect().height || 50;
      setTableHeaderHeight(headerHeight);
      setTableBodyHeight(Math.max(1, Math.floor(container.clientHeight - headerHeight)));
    };
    const updateScrollbar = () => {
      const trackHeight = Math.max(0, tableBody.clientHeight - 8);
      const scrollableHeight = tableBody.scrollHeight - tableBody.clientHeight;
      if (trackHeight <= 0 || scrollableHeight <= 1) {
        setTableScrollbar({ trackHeight, thumbHeight: 0, thumbOffset: 0 });
        return;
      }
      const thumbHeight = Math.max(24, trackHeight * tableBody.clientHeight / tableBody.scrollHeight);
      setTableScrollbar({
        trackHeight,
        thumbHeight,
        thumbOffset: (trackHeight - thumbHeight) * tableBody.scrollTop / scrollableHeight,
      });
    };

    updateDimensions();
    updateScrollbar();
    tableBody.addEventListener("scroll", updateScrollbar, { passive: true });
    const observer = new ResizeObserver(() => {
      updateDimensions();
      updateScrollbar();
    });
    observer.observe(container);
    observer.observe(tableBody);
    return () => {
      tableBody.removeEventListener("scroll", updateScrollbar);
      observer.disconnect();
      if (tableBodyRef.current === tableBody) tableBodyRef.current = null;
    };
  }, [pagedRows.length, currentPage, pageSize, tableBodyHeight]);

  const handleTableScrollbarPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const tableBody = tableBodyRef.current;
    const maxThumbOffset = tableScrollbar.trackHeight - tableScrollbar.thumbHeight;
    const scrollableHeight = tableBody ? tableBody.scrollHeight - tableBody.clientHeight : 0;
    if (!tableBody || maxThumbOffset <= 0 || scrollableHeight <= 0) return;

    event.preventDefault();
    const startY = event.clientY;
    const startScrollTop = tableBody.scrollTop;
    const handlePointerMove = (moveEvent: PointerEvent) => {
      tableBody.scrollTop = startScrollTop + ((moveEvent.clientY - startY) / maxThumbOffset) * scrollableHeight;
    };
    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp, { once: true });
    window.addEventListener("pointercancel", handlePointerUp, { once: true });
  };

  return (
    <>
      <div className="prototype-table-container audit-log-table-container">
        <div
          ref={tableScrollRef}
          className="prototype-table-scroll audit-log-table-scroll"
          style={{ "--audit-table-body-height": `${tableBodyHeight}px` } as React.CSSProperties}
        >
          <Table<Row>
            columns={columns}
            dataSource={pagedRows}
            pagination={false}
            rowKey="key"
            rowHoverable={false}
            scroll={{ x: "100%", y: tableBodyHeight }}
            tableLayout="fixed"
            locale={{ emptyText: "暂无匹配的日志记录" }}
          />
          {tableScrollbar.thumbHeight > 0 && (
            <div className="prototype-floating-scrollbar" style={{ top: tableHeaderHeight + 4, height: tableScrollbar.trackHeight }} aria-hidden="true">
              <div className="prototype-floating-scrollbar-thumb" style={{ height: tableScrollbar.thumbHeight, transform: `translateY(${tableScrollbar.thumbOffset}px)` }} onPointerDown={handleTableScrollbarPointerDown} />
            </div>
          )}
        </div>
      </div>
      <AccessTablePagination
        current={currentPage}
        pageSize={pageSize}
        total={rows.length}
        onChange={(page, nextPageSize) => {
          onPageChange(nextPageSize === pageSize ? page : 1);
          setPageSize(nextPageSize);
        }}
      />
    </>
  );
}
