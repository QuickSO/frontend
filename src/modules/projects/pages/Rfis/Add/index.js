// src/modules/projects/pages/Rfis/Add/index.js
import React, { useState, useEffect } from "react";
import { AddForm } from "../../../components";
import { useNavigate, useSearchParams } from "react-router-dom";
import { makeConfig } from "./config";
import { useSelector } from "react-redux";
import axios from "axios";
import qs from "qs";
import { fetchData } from "../../../../../utils/helpers/data.helper";

const Page = () => {
  const navigate = useNavigate();
  const auth = useSelector((state) => state?.auth);
  const config = makeConfig({ navigate, auth });
  const [searchParams] = useSearchParams();
  const projectIdFromQuery = searchParams.get("project");

  const [values, setValues] = useState({
    once_answered: [true, false]?.map((item) => ({
      value: item,
      label: item ? "Yes" : "No",
    })),
    distribution_list: ["Complaint", "Delay", "Query"]?.map((item) => ({
      value: item,
      label: item,
    })),
    assigned_to: [],
    project: [],
    company_name: [],
    task_description: [],
  });

  const contentTypes = [
    {
      slug: "employees",
      query: { filters: { is_deleted: false } },
      transformer: (item) => ({
        value: item?.id,
        label: `${item?.first_name} ${item?.last_name}`,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          assigned_to: data, // 👈 single list used
        })),
    },
    {
      slug: "projects",
      transformer: (item) => ({ value: item?.id, label: item?.name }),
      onSuccess: (data) =>
        setValues((prev) => ({ ...prev, project: data })),
    },
    {
      slug: "companies",
      transformer: (item) => ({ value: item?.id, label: item?.name }),
      onSuccess: (data) =>
        setValues((prev) => ({ ...prev, company_name: data })),
    },
  ];

  const fetchTasksByProject = async (projectId) => {
    if (!projectId) {
      setValues((prev) => ({ ...prev, task_description: [] }));
      return;
    }
    const queryObject = {
      populate: "*",
      filters: { project: { id: { $eq: projectId } } },
    };
    try {
      const response = await axios.get(
        `${
          process.env.REACT_APP_API_URL || "http://localhost:1337"
        }/tasks?${qs.stringify(queryObject)}`
      );
      const tasks =
        response?.data?.data?.map((task) => ({
          value: task?.id,
          label: task?.attributes?.name?.trim(),
        })) || [];
      setValues((prev) => ({ ...prev, task_description: tasks }));
    } catch (err) {
      console.error("Error fetching tasks for project", err);
      setValues((prev) => ({ ...prev, task_description: [] }));
    }
  };

  useEffect(() => {
    contentTypes.forEach((contentType) => fetchData(contentType));
    if (projectIdFromQuery) fetchTasksByProject(projectIdFromQuery);
  }, [projectIdFromQuery]);

  return (
    <AddForm
      config={config}
      values={values}
      onFieldChange={{
        project: async (antForm) => {
          const projectId = antForm.getFieldValue("project");
          antForm.setFieldValue("task_description", undefined);
          await fetchTasksByProject(projectId);
        },
      }}
    />
  );
};

export default Page;
