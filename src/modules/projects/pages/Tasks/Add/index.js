import React, { useState, useEffect } from "react";
import { AddForm } from "../../../components";
import { useNavigate, useSearchParams } from "react-router-dom";
import { makeConfig } from "./config";
import { useSelector } from "react-redux";
import { fetchData } from "../../../../../utils/helpers/data.helper";
import { axios } from "../../../../../App";
import qs from "qs";

const Page = (props) => {
  const navigate = useNavigate();
  const auth = useSelector((state) => state?.auth);
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("projectId");
  const config = makeConfig({ navigate, auth });

  const [values, setValues] = useState({
    status: ["Pending", "Active", "On Hold", "Completed"]?.map((item) => ({
      value: item,
      label: item,
    })),
    type: ["Task", "Milestone"]?.map((item) => ({
      value: item,
      label: item,
    })),
    all_tasks: [],
    all_milestones: [],
  });

  const contentTypes = [
    {
      slug: "employees",
      query: {
        sort: ["first_name:asc"],
        filters: {
          is_deleted: false,
        },
      },
      transformer: (item) => ({
        value: item?.id,
        label: `${item?.first_name} ${item?.last_name}`,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          assignees: data,
        })),
    },
    {
      slug: "projects",
      query: {
        populate: "*",
        ...(projectId && {
          filters: {
            id: projectId,
          },
        }),
      },
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
        location: item?.location,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          project: data,
        })),
    },
    {
      slug: "machines",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          machines: data,
        })),
    },
    {
      slug: "hand-tools",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          hand_tools: data,
        })),
    },
    {
      slug: "tasks",
      query: {
        populate: "*",
      },
      onSuccess: (data) => {
        setValues((prev) => ({
          ...prev,
          dependencies: data?.map((item) => ({
            value: item?.id,
            label: item?.name,
            type: item?.type,
          })),
          all_tasks: data,
          all_milestones: data
            ?.filter((item) => item?.type === "Milestone")
            ?.map((item) => ({
              value: item?.id,
              label: item?.name,
              type: item?.type,
              project_id: item?.project?.data?.id,
            })),
        }));
      },
    },
    {
      slug: "work-items",
      query: {
        populate: "*",
      },
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          all_work_item: data,
        })),
    },
    {
      slug: "holidays",
      query: {
        populate: "*",
      },
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          holidays: data,
        })),
    },
  ];

  // 🔥 fetch tasks when project changes
  const fetchTasksByProject = async (projectId) => {
    if (!projectId) {
      setValues((prev) => ({
        ...prev,
        project_tasks: [],
      }));
      return;
    }

    const queryObject = {
      populate: "*",
      filters: {
        project: { id: { $eq: projectId } },
      },
    };

    try {
      const response = await axios.get(
        `tasks?${qs.stringify(queryObject)}`
      );

      const tasks = response?.data?.data?.map((task) => ({
        value: task?.id,
        label: task?.attributes?.name?.trim(),
      }));

      setValues((prev) => ({
        ...prev,
        project_tasks: tasks,
      }));
    } catch (err) {
      console.error("Error fetching tasks for project", err);
      setValues((prev) => ({
        ...prev,
        project_tasks: [],
      }));
    }
  };

  useEffect(() => {
    contentTypes?.forEach((contentType) => {
      fetchData(contentType);
    });

    // if projectId exists in query string, fetch tasks immediately
    if (projectId) {
      fetchTasksByProject(projectId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  console.log("task consoless", values);

  return (
    <AddForm
      config={config}
      values={values}
      mode={props?.mode}
      onEmbedFinish={props?.onEmbedFinish}
      onEmbedCancel={props?.onEmbedCancel}
      data={props?.data}
      disabledItems={props?.disabledItems}
      visibility={{
        milestone: (data) => {
          return data?.type === "Task";
        },
      }}
      onFieldChange={{
        type: (antForm) => {
          const typeId = antForm.getFieldValue("type");
          const projectId = antForm.getFieldValue("project");

          antForm.setFieldValue("milestone", undefined);

          if (typeId && typeId?.toLowerCase() === "task") {
            setValues((prev) => ({
              ...prev,
              milestone: values?.all_milestones?.filter(
                (item) => item?.project_id === Number(projectId)
              ),
            }));
          } else {
            setValues((prev) => ({
              ...prev,
              milestone: [],
            }));
          }
        },
        project: async (antForm) => {
          const typeId = antForm.getFieldValue("type");
          const projectId = antForm.getFieldValue("project");

          // reset milestone + project tasks
          antForm.setFieldValue("milestone", undefined);
          antForm.setFieldValue("project_tasks", undefined);

          if (typeId?.toLowerCase() === "task") {
            setValues((prev) => ({
              ...prev,
              milestone: values?.all_milestones?.filter(
                (item) => item?.project_id === Number(projectId)
              ),
            }));
          } else {
            setValues((prev) => ({
              ...prev,
              milestone: [],
            }));
          }

          // 🔥 fetch tasks for selected project
          await fetchTasksByProject(projectId);

          // --- existing budget-tracker logic ---
          const queryObject = {
            populate: "*",
            filters: {
              project: projectId,
            },
          };

          const response = await axios.get(
            `budget-trackers?${qs.stringify(queryObject)}`
          );

          const budget_tracker_id = response?.data?.data?.[0]?.id;

          const phaseObject = {
            populate: "*",
            filters: {
              budget_tracker: budget_tracker_id,
            },
          };

          const res = await axios.get(
            `budget-tracker-phases?${qs.stringify(phaseObject)}`
          );

          if (res?.data?.data?.length > 0) {
            const milestone_map = {};

            res?.data?.data?.forEach((item) => {
              item?.attributes?.milestone?.data?.forEach((milestone) => {
                milestone_map[milestone.id] = {
                  value: milestone.id,
                  label: milestone.attributes.name,
                  budget_id: item.id,
                };
              });
            });

            const milestoneList = Object.values(milestone_map);

            setValues((prev) => ({
              ...prev,
              milestone: milestoneList,
            }));
          }
        },
      }}
    />
  );
};

export default Page;
