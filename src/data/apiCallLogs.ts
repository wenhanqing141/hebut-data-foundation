import dayjs from "dayjs";
import type { LogResult } from "./auditLogs";

const callers = {
  校园门户: { id: "app-campus-portal", ip: "192.0.2.18" },
  数据同步服务: { id: "app-sync", ip: "198.51.100.23" },
  图书馆: { id: "app-library", ip: "203.0.113.42" },
  移动校园: { id: "app-mobile", ip: "192.0.2.56" },
  一站式服务: { id: "app-service", ip: "198.51.100.77" },
};

const providers = {
  日程: "app-schedule",
  教务系统: "app-academic",
  校园卡: "app-campus-card",
  通知平台: "app-notice",
};

type CallSample = {
  time: string;
  caller: keyof typeof callers;
  app: keyof typeof providers;
  api: string;
  method: "POST" | "GET";
  status: number;
  duration: number;
  body: Record<string, string | number>;
  error?: { code: number; message: string };
};

export type ApiCallLog = Omit<CallSample, "error"> & {
  key: string;
  appId: string;
  ip: string;
  result: LogResult;
  headers: Record<string, string>;
  response: { code: number; message: string; requestId: string };
};

const samples: CallSample[] = [
  {
    time: "10:48:36", caller: "校园门户", app: "日程", api: "创建日程", method: "POST", status: 200, duration: 128,
    body: { title: "工作例会", startAt: "2026-12-15 09:00:00" },
  },
  {
    time: "10:46:12", caller: "数据同步服务", app: "教务系统", api: "查询学生信息", method: "GET", status: 200, duration: 246,
    body: { departmentId: "D012", page: 1, pageSize: 20 },
  },
  {
    time: "10:42:57", caller: "图书馆", app: "校园卡", api: "查询人员信息", method: "GET", status: 403, duration: 32,
    body: { cardNo: "[已脱敏]" }, error: { code: 403, message: "调用方未获得接口权限，未返回人员信息" },
  },
  {
    time: "10:38:41", caller: "移动校园", app: "教务系统", api: "查询院系信息", method: "GET", status: 200, duration: 83,
    body: { departmentId: "D012" },
  },
  {
    time: "10:35:06", caller: "一站式服务", app: "通知平台", api: "发送通知", method: "POST", status: 200, duration: 64,
    body: { templateId: "notice-07", receiver: "[已脱敏]" }, error: { code: 4001, message: "通知模板已停用，通知未发送" },
  },
  {
    time: "10:28:54", caller: "校园门户", app: "日程", api: "查询日程列表", method: "GET", status: 200, duration: 112,
    body: { page: 1, pageSize: 10 },
  },
  {
    time: "10:24:19", caller: "数据同步服务", app: "教务系统", api: "查询组织机构", method: "GET", status: 200, duration: 98,
    body: { parentId: "D001" },
  },
  {
    time: "10:17:32", caller: "移动校园", app: "校园卡", api: "查询人员信息", method: "GET", status: 429, duration: 27,
    body: { cardNo: "[已脱敏]" }, error: { code: 429, message: "请求过于频繁，未返回人员信息" },
  },
  {
    time: "10:08:45", caller: "一站式服务", app: "通知平台", api: "发送通知", method: "POST", status: 200, duration: 315,
    body: { templateId: "notice-12", receiver: "[已脱敏]" },
  },
  {
    time: "09:56:27", caller: "图书馆", app: "教务系统", api: "查询院系信息", method: "GET", status: 200, duration: 74,
    body: { departmentId: "D021" },
  },
];

export const apiCallLogs: ApiCallLog[] = Array.from({ length: 6 }, (_, day) => {
  const date = dayjs("2026-12-14").subtract(day, "day");
  return samples.map(({ time }, index): ApiCallLog => {
    const { error, ...call } = samples[(index + day * 3) % samples.length];
    const requestId = `req-${date.format("YYYYMMDD")}-${String(24 - index).padStart(4, "0")}`;
    const { ip, id } = callers[call.caller];
    return {
      ...call,
      key: requestId,
      time: `${date.format("YYYY-MM-DD")} ${time}`,
      duration: call.duration + day * 7,
      appId: providers[call.app],
      ip,
      result: error ? "失败" : "成功",
      headers: { "x-request-id": requestId, "x-app-id": id, authorization: "[已脱敏]" },
      response: { ...(error ?? { code: 0, message: "调用成功" }), requestId },
    };
  });
}).flat();
