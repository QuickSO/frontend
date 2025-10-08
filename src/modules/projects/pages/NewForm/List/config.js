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
    { title: "Task Code", dataIndex: "task_code", selectable: true, width: 220 },
    { title: "Contract", dataIndex: "contract_short_name", selectable: true, width: 260 },
    { title: "Structure Type", dataIndex: "structure_type_fk", selectable: true, width: 180 },
    { title: "Structure", dataIndex: "structure", selectable: true, width: 140 },
    { title: "Component", dataIndex: "component", selectable: true, width: 120 },
    { title: "Component ID", dataIndex: "component_id", selectable: true, width: 140 },
    { title: "Activity Name", dataIndex: "activity_name", selectable: true, width: 220 },
    { title: "Weightages", dataIndex: "weightages", selectable: true, width: 120 },
    {
      title: "Unit",
      dataIndex: "unit",
      selectable: true,
      width: 110,
      render: (text) => text || "N/A",
    },
    {
      title: "Scope (%)",
      dataIndex: "scope",
      selectable: true,
      width: 130,
      render: (val) => (val || val === 0 ? `${val}%` : "-"),
    },
    {
      title: "BL Project Start",
      dataIndex: "bl_project_start",
      selectable: true,
      sorter: (a, b) =>
        moment(a.bl_project_start).unix() - moment(b.bl_project_start).unix(),
      render: (text) =>
        text ? <span>{moment(text).format("DD-MM-YYYY")}</span> : "-",
      width: 160,
    },
    {
      title: "BL Project Finish",
      dataIndex: "bl_project_finish",
      selectable: true,
      sorter: (a, b) =>
        moment(a.bl_project_finish).unix() -
        moment(b.bl_project_finish).unix(),
      render: (text) =>
        text ? <span>{moment(text).format("DD-MM-YYYY")}</span> : "-",
      width: 170,
    },
    {
      title: "Completed (%)",
      dataIndex: "completed",
      selectable: true,
      width: 150,
      render: (val) => (val || val === 0 ? `${val}%` : "-"),
    },
  ],
  // inherit slugs/entityNames/etc from the base module config
  ...base,
};
