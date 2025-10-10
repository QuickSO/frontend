import React, { useState, useEffect, useRef } from "react";
import { AddForm } from "../../../components";
import { useNavigate } from "react-router-dom";
import { makeConfig } from "./config";
import { useSelector } from "react-redux";
import axios from "axios";
import qs from "qs";
import dayjs from "dayjs";

// I must extend dayjs so rc-picker (AntD DatePicker) can call .weekday() etc.
import weekday from "dayjs/plugin/weekday";
import localeData from "dayjs/plugin/localeData";
import customParseFormat from "dayjs/plugin/customParseFormat";
import weekOfYear from "dayjs/plugin/weekOfYear";
import weekYear from "dayjs/plugin/weekYear";

// enable them once
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.extend(customParseFormat);
dayjs.extend(weekOfYear);
dayjs.extend(weekYear);

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:1337";

const Page = () => {
  const navigate = useNavigate();
  const auth = useSelector((state) => state?.auth);
  const config = makeConfig({ navigate, auth });

  // I keep a lookup for the currently fetched tasks to quickly grab dates/name/progress by id
  const taskDictRef = useRef({}); // { [taskId]: { id, name, start_date, end_date, progress } }
  // quick map for gantt progress values returned by /api/gantt/projects/:id
  const ganttProgressRef = useRef({}); // { [taskId]: progress }

  // I preload dropdowns for Unit, Project and Task
  const [values, setValues] = useState({
    unit: [
      { value: "CUM", label: "Cubic Meter (CUM)" },
      { value: "SQM", label: "Square Meter (SQM)" },
      { value: "NOS", label: "Number (NOS)" },
    ],
    project: [],
    task: [],
  });

  const fetchProjects = async () => {
    try {
      const queryObject = {
        filters: { is_deleted: false },
        pagination: { pageSize: 200 },
        sort: ["name:asc"],
        fields: ["name"],
      };

      const res = await axios.get(`${API_URL}/projects?${qs.stringify(queryObject)}`);
      const projects =
        res?.data?.data?.map((p) => ({
          value: p?.id,
          label: p?.attributes?.name || `Project ${p?.id}`,
        })) || [];

      setValues((prev) => ({ ...prev, project: projects }));
    } catch (err) {
      console.error("Error fetching projects:", err);
      setValues((prev) => ({ ...prev, project: [] }));
    }
  };

  const fetchTasksForProject = async (projectId) => {
    if (!projectId) {
      taskDictRef.current = {};
      setValues((prev) => ({ ...prev, task: [] }));
      return;
    }

    try {
      const queryObject = {
        populate: {
          tasks: {
            fields: ["name", "start_date", "end_date", "progress"], // I include progress too (fallback)
          },
        },
      };

      const res = await axios.get(`${API_URL}/projects/${projectId}?${qs.stringify(queryObject)}`);

      const tasks = res?.data?.data?.attributes?.tasks?.data || [];

      // try to pull progress from the gantt endpoint first
      try {
        const ganttRes = await axios.get(`${API_URL}/gantt/projects/${projectId}`);
        const ganttTasks = ganttRes?.data?.data?.tasks || [];
        const progressMap = {};
        ganttTasks.forEach((gt) => {
          if (gt?.id != null) progressMap[gt.id] = gt.progress ?? null;
        });
        ganttProgressRef.current = progressMap;
      } catch (err) {
        console.warn("Failed to fetch gantt progress:", err?.message || err);
        ganttProgressRef.current = {};
      }

      const options = tasks.map((t) => ({
        value: t?.id,
        label: t?.attributes?.name?.trim() || `Task ${t?.id}`,
      }));

      const dict = {};
      tasks.forEach((t) => {
        const id = t?.id;
        const attr = t?.attributes || {};
        const progressFromGantt = ganttProgressRef.current?.[id];
        dict[id] = {
          id,
          name: attr?.name || "",
          start_date: attr?.start_date || null,
          end_date: attr?.end_date || null,
          // I prefer gantt progress; if missing, I fallback to the task attribute
          progress: progressFromGantt != null ? progressFromGantt : (attr?.progress ?? null),
        };
      });
      taskDictRef.current = dict;

      setValues((prev) => ({ ...prev, task: options }));
    } catch (err) {
      console.error("Error fetching tasks for project:", err);
      taskDictRef.current = {};
      setValues((prev) => ({ ...prev, task: [] }));
    }
  };

  // I always return dayjs or null for DatePicker fields
  const toDayjsOrNull = (v) => {
    if (!v) return null;
    const d = dayjs(v);
    return d.isValid() ? d : null;
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <AddForm
      config={config}
      values={values}
      onFieldChange={{
        // when the project changes, I fetch tasks and clear dependent fields
        project: async (antForm) => {
          const pid = antForm.getFieldValue("project");

          antForm.setFieldsValue({
            task: undefined,
            activity_name: undefined,
            task_code: undefined,
            bl_project_start: null,   // must be null (not undefined/string)
            bl_project_finish: null,  // must be null (not undefined/string)
            completed: undefined,
          });

          await fetchTasksForProject(pid);
        },

        // when a task is selected, I fill: activity_name, task_code, dates, and completed (%)
        task: async (antForm) => {
          const selectedTaskId = antForm.getFieldValue("task");
          const t = taskDictRef.current?.[selectedTaskId];

          const progress = t?.progress != null ? Number(t.progress) : undefined;

          antForm.setFieldsValue({
            activity_name: t?.name ?? "",
            task_code: t?.id != null ? String(t.id) : "",
            bl_project_start: toDayjsOrNull(t?.start_date),
            bl_project_finish: toDayjsOrNull(t?.end_date),
            completed: progress,
          });
        },
      }}
    />
  );
};

export default Page;
