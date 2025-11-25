// src/modules/projects/pages/Rfis/Edit/index.js
// Loads an RFI by :id and shows stage actions.
// Form is editable only in REJECTED (Admin/Contractors).
// "Reopen" saves form fields AND re-opens workflow to Stage 1.

import React, { useEffect, useMemo, useState } from "react";
import { AddForm } from "../../../components";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button, notification, Typography, Select, Input, Card, Descriptions, Modal } from "antd";
import qs from "qs";
import { axios as appAxios } from "../../../../../App"; // MUST inject Authorization
import axios from "axios";
import { STRAPI_URL } from "../../../../../constants";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const { Text } = Typography;
const { TextArea } = Input;

// API base (may include `/api`) – used for JSON requests.
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:1337/api";
// File base should NOT include `/api`; prefer STRAPI_URL, otherwise strip `/api` if present.
const FILE_BASE_URL = (STRAPI_URL || API_URL.replace(/\/api\/?$/, "") || "http://localhost:1337").replace(
  /\/$/,
  ""
);

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const toDayjsDateOrNull = (v) => {
  if (!v) return null;
  const d = dayjs(v);
  return d.isValid() ? d : null;
};

const toDayjsTimeOrNull = (v) => {
  if (!v) return null;
  const s = String(v).trim();
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(s)) {
    const fmt = s.length > 5 ? "HH:mm:ss" : "HH:mm";
    const d = dayjs(s, fmt);
    return d.isValid() ? d : null;
  }
  if (s.includes("T")) {
    const d = dayjs(s);
    return d.isValid() ? d : null;
  }
  return null;
};

const norm = (v) => (v == null ? "" : String(v).trim().toUpperCase());

const fullName = (emp) => {
  if (!emp) return "";
  const fn = emp?.first_name || "";
  const ln = emp?.last_name || "";
  return `${fn} ${ln}`.trim();
};

const currentUserName = (auth) => {
  const emp = auth?.user?.employee;
  if (emp?.first_name || emp?.last_name) return fullName(emp);
  return auth?.user?.username || auth?.user?.email || "Unknown";
};

/* Quick lookup from employeeId -> name */
const optionLabelByValue = (options, value) => {
  const opt = (options || []).find((o) => String(o.value) === String(value));
  return opt ? opt.label : "";
};

/* ----- Contractor check (your helper) ----- */
const str = (v) => (typeof v === "string" ? v.trim().toLowerCase() : "");
const hasContractorsRole = (u) => {
  const items = Array.isArray(u?.app_roles?.data)
    ? u.app_roles.data
    : Array.isArray(u?.app_roles)
    ? u.app_roles
    : [];

  return items.some((r) => {
    const name = r?.attributes?.name ?? r?.name ?? "";
    return str(name) === "contractors";
  });
};

/* ----- helpers to build payload like config.js ----- */
const floatOrUndefined = (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = typeof v === "string" ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const formatDateOnly = (date) => {
  if (!date) return undefined;
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return undefined;
    return d.toISOString().split("T")[0];
  } catch {
    return undefined;
  }
};

// Always output HH:mm:ss (Strapi time field)
const formatTimeOnly = (dateTime) => {
  if (!dateTime) return undefined;
  try {
    const s = String(dateTime).trim();
    if (/^\d{2}:\d{2}(:\d{2})?$/.test(s)) {
      const [hh, mm, ss = "00"] = s.split(":");
      return `${hh}:${mm}:${ss}`;
    }
    const d = new Date(dateTime);
    if (isNaN(d.getTime())) return undefined;
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  } catch {
    return undefined;
  }
};

const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

// Extract Strapi media IDs from AntD Upload file list
const extractMediaIds = (list = []) =>
  (Array.isArray(list) ? list : [])
    .map((f) => {
      if (f?.id) return f.id;
      const resp =
        f?.response ||
        f?.originFileObj?.response ||
        null;

      if (!resp) return null;

      if (Array.isArray(resp)) {
        const first = resp[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      if (resp.id) return resp.id;

      if (Array.isArray(resp.data)) {
        const first = resp.data[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      if (resp.data?.id) return resp.data.id;

      return null;
    })
    .filter(Boolean);

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const Page = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auth = useSelector((s) => s?.auth);

  const myEmployeeId = auth?.user?.employee?.id || auth?.user?.employee_id || null;
  const myEmployeeUid = auth?.user?.employee?.uid || auth?.user?.uid || null;
  const myName = currentUserName(auth);
  const IS_ADMIN = !!auth?.user?.is_admin;

  /* Keep a handle to Ant Form & latest values snapshot */
  const [antFormApi, setAntFormApi] = useState(null);
  const [formSnapshot, setFormSnapshot] = useState(null);

  const [values, setValues] = useState({
    project: [],
    task_description: [],
    assigned_to: [],
  });

  const [record, setRecord] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  const WF = {
    STAGE1: "PENDING_STAGE_1",
    STAGE2: "PENDING_STAGE_2",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
  };

  // local stage controls (approve/reject panel still used when not rejected)
  const [nextAssigneeId, setNextAssigneeId] = useState(undefined);
  const [approverRemark, setApproverRemark] = useState("");
  const [decision, setDecision] = useState(null);

  /* ----------------------------- Dropdown data ---------------------------- */

  const fetchEmployees = async () => {
    const q = { filters: { is_deleted: false }, pagination: { pageSize: 9999 } };
    const res = await appAxios.get(`/employees?${qs.stringify(q)}`);
    const list =
      res?.data?.data?.map((e) => ({
        value: e?.id,
        label: fullName(e?.attributes),
        _raw: e?.attributes,
      })) || [];
    setValues((p) => ({ ...p, assigned_to: list }));
  };

  const fetchProjects = async () => {
    const q = { pagination: { pageSize: 9999 }, fields: ["name"], sort: ["name:asc"] };
    const res = await appAxios.get(`/projects?${qs.stringify(q)}`);
    const list =
      res?.data?.data?.map((p) => ({ value: p?.id, label: p?.attributes?.name })) || [];
    setValues((prev) => ({ ...prev, project: list }));
  };

  const fetchTasksByProject = async (projectId) => {
    if (!projectId) {
      setValues((prev) => ({ ...prev, task_description: [] }));
      return;
    }
    const q = {
      populate: "*",
      filters: { project: { id: { $eq: projectId } } },
      pagination: { pageSize: 9999 },
    };
    const res = await axios.get(`${API_URL}/tasks?${qs.stringify(q)}`);
    const tasks =
      res?.data?.data?.map((t) => ({ value: t?.id, label: t?.attributes?.name?.trim() })) || [];
    setValues((prev) => ({ ...prev, task_description: tasks }));
  };

  /* ------------------------------ Load record ----------------------------- */

  const fetchRecord = async () => {
    const q = {
      populate: {
        project: { fields: ["name"] },
        task_description: { fields: ["name"] },
        assigned_to: { fields: ["first_name", "last_name", "uid"] },
        drawing_rfi: true,
      },
    };
    const res = await appAxios.get(`/rfis/${id}?${qs.stringify(q)}`);
    const d = res?.data?.data;
    const a = d?.attributes || {};

    const flat = {
      id: d?.id,
      rfi_number: a?.rfi_number ?? "",
      work_desc: a?.work_desc ?? "",
      structure_id: a?.structure_id ?? "",
      company_name: a?.company_name ?? "J Kumar Infraprojects Pvt Ltd",
      type: a?.type ?? "BVI/NSP",
      side: a?.side ?? "",
      remarks: a?.remarks ?? "",

      chainage_from: a?.chainage_from ?? "",
      chainage_to: a?.chainage_to ?? "",
      length: a?.length ?? "",

      inspection_date: toDayjsDateOrNull(a?.inspection_date),
      submission_date: toDayjsDateOrNull(a?.submission_date),
      inspection_time: toDayjsTimeOrNull(a?.inspection_time),

      project: a?.project?.data?.id ?? undefined,
      task_description: a?.task_description?.data?.id ?? undefined,

      assigned_to: a?.assigned_to?.data?.id ?? undefined,
      assigned_to_uid: a?.assigned_to?.data?.attributes?.uid || null,
      assigned_to_name: fullName(a?.assigned_to?.data?.attributes),

      // normalized statuses
      stage1_approval: norm(a?.stage1_approval) || "PENDING",
      stage2_approval: norm(a?.stage2_approval) || "PENDING",
      approval_workflow: norm(a?.approval_workflow || WF.STAGE1),

      approver1_comment: a?.approver1_comment || "",
      approver2_comment: a?.approver2_comment || "",

      approver1_name: a?.approver1_name || "",
      approver1_uid: a?.approver1_uid || "",
      approver2_name: a?.approver2_name || "",
      approver2_uid: a?.approver2_uid || "",

      // Media mapped for AntD Upload (keep id!)
      drawing_rfi: Array.isArray(a?.drawing_rfi?.data)
        ? a.drawing_rfi.data.map((f) => {
            const attrs = f.attributes || {};
            // Prefer a smaller preview size if available
            const fmts = attrs.formats || {};
            const rawUrl =
              fmts.medium?.url ||
              fmts.small?.url ||
              fmts.thumbnail?.url ||
              attrs.url ||
              "";
            const fullUrl =
              rawUrl.startsWith("http") || rawUrl.startsWith("blob:")
                ? rawUrl
                : `${FILE_BASE_URL}${rawUrl}`;
            return {
              id: f.id,
              uid: String(f.id),
              name: attrs.name,
              url: fullUrl,
            };
          })
        : [],
    };

    setRecord(flat);

    if (flat.approval_workflow === WF.STAGE1) {
      setApproverRemark(flat.approver1_comment || "");
    } else if (flat.approval_workflow === WF.STAGE2) {
      setApproverRemark(flat.approver2_comment || "");
    } else {
      setApproverRemark("");
    }

    if (flat.project) await fetchTasksByProject(flat.project);
  };

  /* ------------------------------ Permissions ----------------------------- */

  const isStage1 = record?.approval_workflow === WF.STAGE1;
  const isStage2 = record?.approval_workflow === WF.STAGE2;
  const isApproved = record?.approval_workflow === WF.APPROVED;

  // Consider rejected if ANY status shows REJECTED
  const isRejected = [record?.approval_workflow, record?.stage1_approval, record?.stage2_approval]
    .map(norm)
    .includes(WF.REJECTED);

  // Edit access is globally disabled for this form: always read-only.
  const CAN_EDIT_FORM = false;

  const isAssignee =
    (myEmployeeId && record?.assigned_to && Number(myEmployeeId) === Number(record.assigned_to)) ||
    (myEmployeeUid && record?.assigned_to_uid && record.assigned_to_uid === myEmployeeUid);

  const resolveStage1AssigneeId = () => {
    if (record?.approver1_uid) {
      const m = (values.assigned_to || []).find((o) => o?._raw?.uid === record.approver1_uid);
      if (m) return m.value;
    }
    return record?.assigned_to;
  };

  /* -------------------------------------------------------------------------- */
  /*                                PUT helper                                  */
  /* -------------------------------------------------------------------------- */

  const putUpdate = async (patch, afterLocalUpdate) => {
    try {
      const cleaned = Object.fromEntries(
        Object.entries(patch)
          .map(([k, v]) => {
            if (["assigned_to"].includes(k)) {
              if (v === undefined) return [k, undefined];
              if (v === null) return [k, null];
              const n = Number(v);
              return [k, Number.isFinite(n) ? n : undefined];
            }
            return [k, v];
          })
          .filter(([, v]) => v !== undefined)
      );

      await appAxios.put(`/rfis/${record.id}`, { data: cleaned });

      if (typeof afterLocalUpdate === "function") afterLocalUpdate();

      await fetchRecord();
      notification.success({ message: "Updated successfully" });
    } catch (err) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        err?.message ||
        "Update failed";
      notification.error({ message: "Update failed", description: msg });
      throw err;
    }
  };

  /* --------------------------------- Effects -------------------------------- */

  useEffect(() => {
    fetchEmployees();
    fetchProjects();
    fetchRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Always remove AddForm's Save/Cancel (we save via Reopen button)
  useEffect(() => {
    const root = document.getElementById("rfi-edit-wrap");
    if (!root) return;

    const removeFooter = () => {
      root.querySelectorAll(".ant-btn").forEach((btn) => {
        const t = (btn.textContent || "").trim().toLowerCase();
        if (t === "cancel" || t === "save") {
          btn.closest(".ant-space, .ant-form-item, .ant-row, .ant-col, div")?.remove();
        }
      });
    };

    removeFooter();
    const mo = new MutationObserver(removeFooter);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  /* -------------------------------------------------------------------------- */
  /*             D) Approver display: persisted > legacy > smart fallback       */
  /* -------------------------------------------------------------------------- */

  const approverNames = useMemo(() => {
    const s1 =
      record?.approver1_name ||
      (record?.approval_workflow === WF.STAGE1 ? record?.assigned_to_name : "") ||
      "";

    const s2 =
      record?.approver2_name ||
      (record?.approval_workflow === WF.STAGE2 ? record?.assigned_to_name : "") ||
      "";

    return { s1, s2 };
  }, [record]);

  // Users allowed to view uploaded RFI documents:
  // - Admins
  // - Current assignee (approver at this stage)
  // - Anyone who can edit the form (rejected + contractors/admin)
  const CAN_VIEW_DRAWING = IS_ADMIN || isAssignee || CAN_EDIT_FORM;

  const renderPreviewContent = () => {
    if (!previewFile) return null;

    if (!previewFile.url) {
      return <Text>File URL is missing, cannot preview.</Text>;
    }

    const url =
      previewFile.url.startsWith("http") || previewFile.url.startsWith("blob:")
        ? previewFile.url
        : `${FILE_BASE_URL}${previewFile.url}`;

    const nameOrUrl = previewFile.name || previewFile.url || "";
    const ext = nameOrUrl.toLowerCase();

    if (ext.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg)$/)) {
      return (
        <img
          src={url}
          alt={previewFile.name}
          style={{ maxWidth: "100%", maxHeight: "70vh", objectFit: "contain" }}
        />
      );
    }

    if (ext.endsWith(".pdf")) {
      return (
        <iframe
          src={url}
          style={{ width: "100%", height: "70vh", border: "none" }}
          title={previewFile.name}
        />
      );
    }

    return <Text>Preview not available for this file type.</Text>;
  };

  /* ---------------------------------- Render --------------------------------- */

  const baseConfig = require("./config").makeConfig({ navigate, auth });

  // Build a capture helper so we always have latest AntForm + values
  const captureForm = (antForm) => {
    setAntFormApi(antForm);
    try {
      const snap = antForm.getFieldsValue(true);
      setFormSnapshot(snap);
    } catch (_) {}
  };

  // We'll disable AddForm via prop + always nullify actions so buttons never render.
  const editConfig = { ...baseConfig, actions: null };

  // names we want to listen for to keep snapshot in sync
  const fieldNames = [
    "rfi_number",
    "project",
    "work_desc",
    "task_description",
    "inspection_date",
    "submission_date",
    "structure_id",
    "company_name",
    "type",
    "side",
    "remarks",
    "chainage_from",
    "chainage_to",
    "inspection_time",
    "length",
    "drawing_rfi",
    "approver1_comment",
    "approver2_comment",
  ];

  const onFieldChangeHandlers = fieldNames.reduce((acc, name) => {
    acc[name] = (antForm) => captureForm(antForm);
    return acc;
  }, {});
  onFieldChangeHandlers.project = async (antForm) => {
    captureForm(antForm);
    const projectId = antForm.getFieldValue("project");
    antForm.setFieldValue("task_description", undefined);
    await fetchTasksByProject(projectId);
  };

  return (
    <>
      {/* FORM (editable only while REJECTED by Admin/Contractors) */}
      <div style={{ position: "relative" }}>
        {!CAN_EDIT_FORM && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              background: "transparent",
              pointerEvents: "auto",
            }}
          />
        )}
        <div id="rfi-edit-wrap" style={{ position: "relative", zIndex: 0 }}>
          <AddForm
            config={editConfig}
            values={values}
            data={record}
            disabled={!CAN_EDIT_FORM}
            disabledItems={["company_name", "type", "assigned_to"]}
            onFieldChange={onFieldChangeHandlers}
          />
        </div>
      </div>

      {/* Uploaded documents (read-only) - only for approvers/admins/editors */}
      {CAN_VIEW_DRAWING && Array.isArray(record?.drawing_rfi) && record.drawing_rfi.length > 0 && (
        <Card size="small" style={{ marginTop: 16 }}>
          <Descriptions
            column={1}
            size="small"
            labelStyle={{ width: 180, fontWeight: 600 }}
            title="Uploaded Documents"
          >
            {record.drawing_rfi.map((file) => (
              <Descriptions.Item key={file.id || file.uid} label={file.name || "File"}>
                <Button
                  size="small"
                  onClick={() => {
                    setPreviewFile(file);
                    setPreviewVisible(true);
                  }}
                >
                  View
                </Button>
              </Descriptions.Item>
            ))}
          </Descriptions>
        </Card>
      )}

      <Modal
        title={previewFile?.name || "Preview"}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Close
          </Button>,
        ]}
        width={800}
        centered
      >
        {renderPreviewContent()}
      </Modal>

      {/* Stage panel */}
      {!isApproved && (
        <Card size="small" style={{ marginTop: 16 }}>
          <Descriptions column={1} size="small" labelStyle={{ width: 180, fontWeight: 600 }}>
            <Descriptions.Item label="Approver 1">
              {approverNames.s1 || "-"}
            </Descriptions.Item>
            {(isStage2 || record?.stage2_approval) && (
              <Descriptions.Item label="Approver 2">
                {approverNames.s2 || "-"}
              </Descriptions.Item>
            )}

            {/* REJECTED: Admin/Contractors can Reopen (and SAVE form changes) */}
            {isRejected && CAN_EDIT_FORM && (
              <>
                <Descriptions.Item label="Status">
                  <Text type="danger">Rejected</Text>
                </Descriptions.Item>

                <Descriptions.Item label="Reopen">
                  <Button
                    type="primary"
                    onClick={async () => {
                      try {
                        // Build payload from latest form values (snapshot or current)
                        const v =
                          (antFormApi && antFormApi.getFieldsValue
                            ? antFormApi.getFieldsValue(true)
                            : null) || formSnapshot || {};

                        const payload = compact({
                          project: v?.project,
                          task_description: v?.task_description,
                          rfi_number: v?.rfi_number || undefined,
                          work_desc: v?.work_desc || undefined,
                          structure_id: v?.structure_id || undefined,
                          company_name: "J Kumar Infraprojects Pvt Ltd",
                          type: "BVI/NSP",
                          side: v?.side || undefined,
                          remarks: v?.remarks || undefined,
                          approver1_comment: v?.approver1_comment || undefined,
                          approver2_comment: v?.approver2_comment || undefined,
                          chainage_from: floatOrUndefined(v?.chainage_from),
                          chainage_to: floatOrUndefined(v?.chainage_to),
                          length: floatOrUndefined(v?.length),
                          inspection_date: formatDateOnly(v?.inspection_date),
                          submission_date: formatDateOnly(v?.submission_date),
                          inspection_time: formatTimeOnly(v?.inspection_time),
                          drawing_rfi: extractMediaIds(v?.drawing_rfi),
                        });

                        const s1AssigneeId = resolveStage1AssigneeId();
                        const s1AssigneeName = optionLabelByValue(values.assigned_to, s1AssigneeId);

                        await putUpdate(
                          {
                            ...payload,
                            approval_workflow: WF.STAGE1,
                            stage1_approval: "PENDING",
                            stage2_approval: "PENDING",
                            assigned_to: s1AssigneeId,
                          },
                          () => {
                            setRecord((prev) => ({
                              ...prev,
                              ...payload,
                              approval_workflow: WF.STAGE1,
                              stage1_approval: "PENDING",
                              stage2_approval: "PENDING",
                              assigned_to: s1AssigneeId,
                              assigned_to_name: s1AssigneeName || prev.assigned_to_name,
                            }));
                          }
                        );

                        notification.success({
                          message: "RFI Reopened",
                          description: "Form changes saved and sent for Stage 1 approval.",
                          placement: "topRight",
                        });
                      } catch (err) {
                        console.log(err, ">>>>>>>>>>");
                        notification.error({
                          message: "Failed to Reopen RFI",
                          description: err?.message || "Something went wrong while reopening the form.",
                          placement: "topRight",
                        });
                      }
                    }}
                  >
                    Reopen & Save (Stage 1)
                  </Button>
                </Descriptions.Item>
              </>
            )}

            {/* Stage actions (only assignee or admin) — hidden when rejected */}
            {(IS_ADMIN || isAssignee) && !isRejected && (
              <>
                <Descriptions.Item label="Action">
                  <Select
                    placeholder="Select action"
                    style={{ width: 360 }}
                    value={decision}
                    onChange={setDecision}
                    options={[
                      { value: "approve", label: "Approve" },
                      { value: "reject", label: "Reject" },
                    ]}
                  />
                </Descriptions.Item>

                {record?.approval_workflow === WF.STAGE1 && decision === "approve" && (
                  <Descriptions.Item label="Next approver (Stage 2)">
                    <Select
                      placeholder="Select employee"
                      style={{ width: 360 }}
                      options={values.assigned_to}
                      value={nextAssigneeId}
                      onChange={setNextAssigneeId}
                      showSearch
                      optionFilterProp="label"
                    />
                  </Descriptions.Item>
                )}

                <Descriptions.Item label={`Remark (${isStage1 ? "Approver 1" : "Approver 2"})`}>
                  <TextArea
                    placeholder="Add your remark"
                    value={approverRemark}
                    onChange={(e) => setApproverRemark(e.target.value)}
                    rows={4}
                    style={{ maxWidth: 640 }}
                  />
                </Descriptions.Item>

                <Descriptions.Item label="">
                  <div style={{ display: "flex", gap: 8 }}>
                    <Button
                      type="primary"
                      onClick={async () => {
                        try {
                          if (!decision) {
                            notification.warning({ message: "Please select an action." });
                            return;
                          }

                          if (record?.approval_workflow === WF.STAGE1) {
                            if (decision === "approve") {
                              if (!nextAssigneeId) {
                                notification.warning({
                                  message: "Select the next approver for Stage 2.",
                                });
                                return;
                              }

                              const nextAssigneeName = optionLabelByValue(
                                values.assigned_to,
                                nextAssigneeId
                              );

                              await putUpdate(
                                {
                                  stage1_approval: "APPROVED",
                                  approver1_comment: approverRemark || null,
                                  approval_workflow: WF.STAGE2,
                                  assigned_to: nextAssigneeId,

                                  approver1_name: myName,
                                  approver1_uid: myEmployeeUid || "",
                                  approver2_name: nextAssigneeName,
                                },
                                () => {
                                  setRecord((prev) => ({
                                    ...prev,
                                    stage1_approval: "APPROVED",
                                    approver1_comment: approverRemark || "",
                                    approval_workflow: WF.STAGE2,
                                    assigned_to: nextAssigneeId,
                                    assigned_to_name: nextAssigneeName,
                                    approver1_name: myName,
                                    approver2_name: nextAssigneeName,
                                  }));
                                }
                              );
                            } else {
                              await putUpdate(
                                {
                                  stage1_approval: "REJECTED",
                                  approver1_comment: approverRemark || null,
                                  approval_workflow: WF.REJECTED,
                                  approver1_name: myName,
                                  approver1_uid: myEmployeeUid || "",
                                },
                                () => {
                                  setRecord((prev) => ({
                                    ...prev,
                                    stage1_approval: "REJECTED",
                                    approver1_comment: approverRemark || "",
                                    approval_workflow: WF.REJECTED,
                                    approver1_name: myName,
                                  }));
                                }
                              );
                            }
                          } else if (record?.approval_workflow === WF.STAGE2) {
                            if (decision === "approve") {
                              await putUpdate(
                                {
                                  stage2_approval: "APPROVED",
                                  approver2_comment: approverRemark || null,
                                  approval_workflow: WF.APPROVED,
                                  approver2_name: myName,
                                  approver2_uid: myEmployeeUid || "",
                                },
                                () => {
                                  setRecord((prev) => ({
                                    ...prev,
                                    stage2_approval: "APPROVED",
                                    approver2_comment: approverRemark || "",
                                    approval_workflow: WF.APPROVED,
                                    approver2_name: myName,
                                  }));
                                }
                              );
                            } else {
                              await putUpdate(
                                {
                                  stage2_approval: "REJECTED",
                                  approver2_comment: approverRemark || null,
                                  approval_workflow: WF.REJECTED,
                                  approver2_name: myName,
                                  approver2_uid: myEmployeeUid || "",
                                },
                                () => {
                                  setRecord((prev) => ({
                                    ...prev,
                                    stage2_approval: "REJECTED",
                                    approver2_comment: approverRemark || "",
                                    approval_workflow: WF.REJECTED,
                                    approver2_name: myName,
                                  }));
                                }
                              );
                            }
                          }

                          setDecision(null);
                          setNextAssigneeId(undefined);
                          setApproverRemark("");
                        } catch (_) {
                          /* handled in putUpdate */
                        }
                      }}
                    >
                      Apply
                    </Button>

                    <Button
                      onClick={() => {
                        setDecision(null);
                        setNextAssigneeId(undefined);
                      }}
                    >
                      Reset
                    </Button>

                    <Button onClick={() => baseConfig.actions?.onBack?.()}>Cancel</Button>
                  </div>
                </Descriptions.Item>
              </>
            )}

            {!IS_ADMIN && !isAssignee && !isRejected && (
              <Descriptions.Item label="">
                <Text type="secondary">
                  Only the current assignee (or admin) can take action at this stage.
                </Text>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}
    </>
  );
};

export default Page;
