// src/modules/projects/pages/Rfis/Edit/index.js
// Loads an RFI by :id (read-only form) and shows stage actions using only `assigned_to`

import React, { useEffect, useMemo, useState } from "react";
import { AddForm } from "../../../components";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button, notification, Typography, Select, Input, Card, Descriptions } from "antd";
import qs from "qs";
import { axios as appAxios } from "../../../../../App"; // MUST inject Authorization
import axios from "axios";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const { Text } = Typography;
const { TextArea } = Input;

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:1337";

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
  const s = String(v);
  if (s.includes("T")) {
    const d = dayjs(s);
    return d.isValid() ? d : null;
  }
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(s)) {
    const fmt = s.length > 5 ? "HH:mm:ss" : "HH:mm";
    const d = dayjs(s, fmt);
    return d.isValid() ? d : null;
  }
  const d = dayjs(s);
  return d.isValid() ? d : null;
};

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

/* A) Quick lookup from employeeId -> name */
const optionLabelByValue = (options, value) => {
  const opt = (options || []).find((o) => String(o.value) === String(value));
  return opt ? opt.label : "";
};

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

  const [values, setValues] = useState({
    project: [],
    task_description: [],
    assigned_to: [],
  });

  const [record, setRecord] = useState(null);

  const WF = {
    STAGE1: "PENDING_STAGE_1",
    STAGE2: "PENDING_STAGE_2",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
  };

  // local stage controls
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
        stage1_approver: { fields: ["first_name", "last_name", "uid"] }, // optional fallback
        stage2_approver: { fields: ["first_name", "last_name", "uid"] }, // optional fallback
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

      // approval & persisted approver names
      stage1_approval: a?.stage1_approval || "PENDING",
      stage2_approval: a?.stage2_approval || "PENDING",
      approval_workflow: (a?.approval_workflow || WF.STAGE1).trim(),

      approver1_comment: a?.approver1_comment || "",
      approver2_comment: a?.approver2_comment || "",

      approver1_name: a?.approver1_name || "", // persisted fields (recommended to add in Strapi)
      approver1_uid: a?.approver1_uid || "",
      approver2_name: a?.approver2_name || "",
      approver2_uid: a?.approver2_uid || "",

      // OPTIONAL fallbacks if you kept old relations
      stage1_approver_name: fullName(a?.stage1_approver?.data?.attributes),
      stage2_approver_name: fullName(a?.stage2_approver?.data?.attributes),

      drawing_rfi: a?.drawing_rfi ?? undefined,
    };

    setRecord(flat);

    // prefill remark box from the correct field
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
  const isFinal = record && [WF.APPROVED, WF.REJECTED].includes(record.approval_workflow);

  const isAssignee =
    (myEmployeeId && record?.assigned_to && Number(myEmployeeId) === Number(record.assigned_to)) ||
    (myEmployeeUid && record?.assigned_to_uid && record.assigned_to_uid === myEmployeeUid);

  /* -------------------------------------------------------------------------- */
  /*                            PUT helper (updated)                            */
  /* B) Update server, then refresh; but update UI immediately via callback     */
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

      // Update UI immediately so names appear without waiting
      if (typeof afterLocalUpdate === "function") afterLocalUpdate();

      // Then refresh from server (keeps everything in sync)
      await fetchRecord();
      notification.success({ message: "Updated successfully" });
    } catch (err) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        err?.message ||
        "Update failed";
      notification.error({ message: "Approve/Reject failed", description: msg });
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

  // Hide AddForm's own Cancel/Save buttons (keeps them gone even on re-render)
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
    // Approver 1: persisted > legacy relation > (if still in stage-1) current assignee > ""
    const s1 =
      record?.approver1_name ||
      record?.stage1_approver_name ||
      (record?.approval_workflow === WF.STAGE1 ? record?.assigned_to_name : "") ||
      "";

    // Approver 2: persisted > legacy relation > (if at stage-2 before action) current assignee > ""
    const s2 =
      record?.approver2_name ||
      record?.stage2_approver_name ||
      (record?.approval_workflow === WF.STAGE2 ? record?.assigned_to_name : "") ||
      "";

    return { s1, s2 };
  }, [record]);

  /* ---------------------------------- Render --------------------------------- */

  const baseConfig = require("./config").makeConfig({ navigate, auth });
  const editConfig = { ...baseConfig, actions: null }; // never show internal save/cancel

  return (
    <>
      {/* LOCKED FORM (always read-only) */}
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            background: "transparent",
            pointerEvents: "auto",
          }}
        />
        <div id="rfi-edit-wrap" style={{ position: "relative", zIndex: 0 }}>
          <AddForm
            config={editConfig}
            values={values}
            data={record}
            disabled={true}
            disabledItems={["company_name", "type", "assigned_to"]}
            onFieldChange={{
              project: async (antForm) => {
                const projectId = antForm.getFieldValue("project");
                antForm.setFieldValue("task_description", undefined);
                await fetchTasksByProject(projectId);
              },
            }}
          />
        </div>
      </div>

      {/* Stage panel (interactive) */}
      {!isFinal && (
        <Card size="small" style={{ marginTop: 16 }}>
          <Descriptions column={1} size="small" labelStyle={{ width: 140, fontWeight: 600 }}>
            <Descriptions.Item label="Approver 1">
              {approverNames.s1 || "-"}
            </Descriptions.Item>
            {(isStage2 || record?.stage2_approval) && (
              <Descriptions.Item label="Approver 2">
                {approverNames.s2 || "-"}
              </Descriptions.Item>
            )}

            {IS_ADMIN || isAssignee ? (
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

                <Descriptions.Item
                  label={`Remark (${isStage1 ? "Approver 1" : "Approver 2"})`}
                >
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
                      /* C) On Apply, set both names locally (and persist if your schema has them) */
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

                                  // these two are persisted only if you added them to the schema; otherwise Strapi will ignore them
                                  approver1_name: myName,
                                  approver1_uid: myEmployeeUid || "",
                                  // For Stage 2 display: we already know who the next approver is
                                  approver2_name: nextAssigneeName,
                                },
                                // Local UI update (instant)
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

                          // reset local UI controls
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
            ) : (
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
