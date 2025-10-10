import base from "../config";
import moment from "moment";

export default {
  id: `${base?.slugs?.plural}-list`,
  pageTitle: base?.entityNames?.plural,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    { path: "", title: base?.entityNames?.plural },
  ],
  columns: [
    // 1) task_code
    { title: "task_code", dataIndex: "task_code", selectable: true, width: 220 },

    // 2) contract_short_name
    { title: "contract_short_name", dataIndex: "contract_short_name", selectable: true, width: 260 },

    // 3) structure_type_fk
    { title: "structure_type_fk", dataIndex: "structure_type_fk", selectable: true, width: 180 },

    // 4) structure
    { title: "structure", dataIndex: "structure", selectable: true, width: 140 },

    // 5) component
    { title: "component", dataIndex: "component", selectable: true, width: 120 },

    // 6) component_id
    { title: "component_id", dataIndex: "component_id", selectable: true, width: 140 },

    // 7) Activity Name (I fallback to task relation name if activity_name is empty)
    {
      title: "Activity Name",
      dataIndex: "activity_name",
      selectable: true,
      width: 220,
      render: (text, row) =>
        text ||
        row?.task?.data?.attributes?.name ||
        row?.taskName || // if you normalized it
        "-",
    },

    // 8) Weightages
    { title: "Weightages", dataIndex: "weightages", selectable: true, width: 120 },

    // 9) unit
    {
      title: "unit",
      dataIndex: "unit",
      selectable: true,
      width: 110,
      render: (text) => text || "N/A",
    },

    // 10) Scope
    {
      title: "Scope",
      dataIndex: "scope",
      selectable: true,
      width: 110,
      render: (val) => (val || val === 0 ? String(val) : "-"),
    },

    // 11) Completed
    {
      title: "Completed",
      dataIndex: "completed",
      selectable: true,
      width: 120,
      render: (val) => (val || val === 0 ? String(val) : "-"),
    },

    // 12) (*)BL Project Start
    {
      title: "(*)BL Project Start",
      dataIndex: "bl_project_start",
      selectable: true,
      width: 160,
      render: (text) => (text ? moment(text).format("DD-MM-YYYY") : "-"),
    },

    // 13) (*)BL Project Finish
    {
      title: "(*)BL Project Finish",
      dataIndex: "bl_project_finish",
      selectable: true,
      width: 170,
      render: (text) => (text ? moment(text).format("DD-MM-YYYY") : "-"),
    },
  ],
  // inherit slugs/entityNames/etc from the base module config
  ...base,
};
