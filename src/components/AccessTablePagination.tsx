import { Pagination } from "antd";
import { DoubleLeft, DoubleRight, Down as DownOutlined, Left, More, Right } from "@icon-park/react";

export function AccessTablePagination({ current, pageSize, total, onChange }: {
  current: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
}) {
  return (
    <div className="prototype-table-pagination access-table-pagination">
      <Pagination
        current={current}
        pageSize={pageSize}
        total={total}
        pageSizeOptions={[10, 20, 50]}
        showSizeChanger={{ suffixIcon: <DownOutlined size={16} /> }}
        showQuickJumper
        showTotal={(count) => `共 ${count} 条`}
        prevIcon={<button className="ant-pagination-item-link" type="button" tabIndex={-1} aria-label="上一页"><Left size={12} aria-hidden="true" /></button>}
        nextIcon={<button className="ant-pagination-item-link" type="button" tabIndex={-1} aria-label="下一页"><Right size={12} aria-hidden="true" /></button>}
        jumpPrevIcon={
          <a className="ant-pagination-item-link">
            <span className="ant-pagination-item-container">
              <DoubleLeft className="ant-pagination-item-link-icon" size={12} aria-hidden="true" />
              <More className="ant-pagination-item-ellipsis" size={12} aria-hidden="true" />
            </span>
          </a>
        }
        jumpNextIcon={
          <a className="ant-pagination-item-link">
            <span className="ant-pagination-item-container">
              <DoubleRight className="ant-pagination-item-link-icon" size={12} aria-hidden="true" />
              <More className="ant-pagination-item-ellipsis" size={12} aria-hidden="true" />
            </span>
          </a>
        }
        onChange={onChange}
      />
    </div>
  );
}
