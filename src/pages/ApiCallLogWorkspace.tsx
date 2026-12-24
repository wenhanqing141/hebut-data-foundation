import { AllApplication, Api, ApiApp, CheckOne, Close, CloseOne, Code, Earth, IdCard, ListNumbers, Send, Stopwatch, Time } from "@icon-park/react";
import { Button, Drawer, Tooltip, message, type TableColumnsType } from "antd";
import { useMemo, useState } from "react";
import { AuditDetailBody, AuditDetailSummary } from "../components/AuditDetailModal";
import { AuditLogFilters, useAuditSearch } from "../components/AuditLogFilters";
import { AuditLogTable, logMetadata, logText, resultTag } from "../components/AuditLogTable";
import { apiCallLogs, type ApiCallLog } from "../data/apiCallLogs";

const appOptions = Array.from(new Set(apiCallLogs.map((log) => log.app)), (app) => ({ value: app, label: app }));
const resultOptions = [
  { value: "成功", label: "成功" },
  { value: "失败", label: "失败" },
];

function PayloadBlock({ data }: { data: object }) {
  return <pre className="audit-record-id call-log-payload">{JSON.stringify(data, null, 2)}</pre>;
}

function CallLogDrawer({ log, onClose }: { log: ApiCallLog | null; onClose: () => void }) {
  const [feedback, contextHolder] = message.useMessage({
    styles: { listContent: { pointerEvents: "none" } },
  });
  const copyRequestId = async (requestId: string) => {
    try {
      await navigator.clipboard.writeText(requestId);
      feedback.success({
        content: "请求 ID 已复制",
        icon: <CheckOne size={16} fill="var(--color-success)" style={{ verticalAlign: "-3px", marginInlineEnd: 8 }} />,
      });
    } catch {
      feedback.error({
        content: "复制失败，请选中请求 ID 手动复制",
        icon: <CloseOne size={16} fill="var(--color-error)" style={{ verticalAlign: "-3px", marginInlineEnd: 8 }} />,
      });
    }
  };

  return (
    <>
      {contextHolder}
      <Drawer
        rootClassName="call-log-drawer"
        title={<>调用日志明细{log && resultTag(log.result)}</>}
        placement="right"
        size={680}
        open={Boolean(log)}
        onClose={onClose}
        closable={{ placement: "end", "aria-label": "关闭" }}
        closeIcon={<Tooltip title="关闭"><span><Close size={20} /></span></Tooltip>}
        destroyOnHidden
      >
        {log && (
          <AuditDetailBody>
            <section>
              <h3>基本信息</h3>
              <AuditDetailSummary items={[
                {
                  icon: ListNumbers, label: "请求 ID",
                  value: (
                    <span className="call-log-request-id">
                      <span>{log.key}</span>
                      <Button type="link" size="small" className="prototype-action-button" onClick={() => copyRequestId(log.key)}>复制</Button>
                    </span>
                  ),
                },
                { icon: Code, label: "HTTP 状态码", value: log.status },
                { icon: ApiApp, label: "调用方名称", value: log.caller },
                { icon: Earth, label: "来源 IP", value: log.ip },
                { icon: AllApplication, label: "接口所属应用", value: log.app },
                { icon: IdCard, label: "所属应用 ID", value: log.appId },
                { icon: Api, label: "调用接口", value: log.api },
                { icon: Send, label: "请求方式", value: log.method },
                { icon: Time, label: "调用时间", value: log.time },
                { icon: Stopwatch, label: "耗时", value: `${log.duration} ms` },
              ]} />
            </section>
            <section>
              <h3>请求信息</h3>
              <dl className="call-log-requests">
                <div><dt>请求头</dt><dd><PayloadBlock data={log.headers} /></dd></div>
                <div><dt>请求体</dt><dd><PayloadBlock data={log.body} /></dd></div>
              </dl>
            </section>
            <section>
              <h3>响应信息</h3>
              <PayloadBlock data={log.response} />
            </section>
          </AuditDetailBody>
        )}
      </Drawer>
    </>
  );
}

export function ApiCallLogWorkspace() {
  const [selected, setSelected] = useState<ApiCallLog | null>(null);
  const { filterProps, appliedFilters, pagination } = useAuditSearch({
    app: "", api: "", result: "", requestId: "",
  });
  const rows = useMemo(() => {
    const { from, to, app, api, result, requestId } = appliedFilters;
    return apiCallLogs.filter((log) => {
      const date = log.time.slice(0, 10);
      return (!from || date >= from) && (!to || date <= to)
        && (!app || log.app === app) && (!result || log.result === result)
        && log.api.includes(api.trim()) && log.key.includes(requestId.trim().toLowerCase());
    });
  }, [appliedFilters]);

  const columns: TableColumnsType<ApiCallLog> = [
    { title: "调用时间", dataIndex: "time", width: "clamp(156px, 17cqw, 194px)", render: logMetadata },
    { title: "调用方名称", dataIndex: "caller", width: "clamp(95px, 11cqw, 212px)", render: logText },
    { title: "接口所属应用", dataIndex: "app", width: "clamp(95px, 11cqw, 212px)", render: logText },
    { title: "调用接口", dataIndex: "api", render: logText },
    { title: "HTTP 状态码", dataIndex: "status", width: "clamp(95px, 10.5cqw, 144px)" },
    { title: "调用结果", dataIndex: "result", width: "clamp(68px, 8cqw, 116px)", render: resultTag },
    { title: "耗时", dataIndex: "duration", width: "clamp(63px, 7.3cqw, 108px)", render: (value: number) => logText(`${value} ms`) },
    { title: "来源 IP", dataIndex: "ip", width: "clamp(109px, 12cqw, 144px)", render: logMetadata },
    {
      title: "操作", key: "operations", width: "clamp(94px, 11cqw, 128px)", fixed: "end",
      render: (_, log) => (
        <Button className="prototype-action-button" type="link" size="small" onClick={() => setSelected(log)}>查看明细</Button>
      ),
    },
  ];

  return (
    <div className="prototype-table-workspace audit-log-workspace">
      <AuditLogFilters
        {...filterProps}
        dateLabel="调用时间"
        allowOpenRange
        fields={[
          { name: "api", label: "接口", placeholder: "请输入接口名称" },
          { name: "requestId", label: "请求 ID", placeholder: "请输入请求 ID" },
          { name: "app", label: "接口所属应用", placeholder: "全部应用", options: appOptions, searchable: true },
          { name: "result", label: "调用结果", options: resultOptions },
        ]}
      />
      <AuditLogTable {...pagination} columns={columns} rows={rows} />
      <CallLogDrawer log={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
