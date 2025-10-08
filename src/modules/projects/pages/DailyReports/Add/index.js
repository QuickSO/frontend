import React, { useState, useEffect } from "react";
import {
  PageHeader,
  Breadcrumb,
  Row,
  Col,
  Form,
  Space,
  Button,
  notification,
  Select,
  Input,
  DatePicker,
  InputNumber,
  Empty,
  Tooltip,
  Popconfirm,
  Alert,
} from "antd";
import FormElement from "../../../components/FormElement";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { makeConfig } from "./config";
import { fetchData } from "../../../../../utils/helpers/data.helper";
import { axios } from "../../../../../App";
import qs from "qs";
import moment from "moment";
import { DeleteOutlined } from "@ant-design/icons";
import { v4 } from "uuid";

const Errors = ({ errors }) => {
  if (errors?.length > 0) {
    return (
      <Col span={24}>
        <div style={styles.errors}>
          <h4 style={styles.errorsTitle}>Errors ({errors?.length})</h4>

          {errors?.map((message, index) => (
            <Alert
              key={index}
              message={message}
              type="error"
              style={styles.alert}
              showIcon
            />
          ))}
        </div>
      </Col>
    );
  }
};

const Page = (props) => {
  const navigate = useNavigate();
  const auth = useSelector((state) => state?.auth);
  const config = makeConfig({ navigate, auth });
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const [allValues, setAllValues] = useState({});
  const [selectorValues, setSelectorValues] = useState({});
  const [tasks, setTasks] = useState([]);
  const [actualTasks, setActualTasks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [errors, setErrors] = useState({
    tasks: [],
    issues: [],
  });
  const [projects, setProjects] = useState([]); // State for projects list
  const [selectedProject, setSelectedProject] = useState(null); // State for selected project

  const contentTypes = [
    {
      slug: "employees",
      query: (() => {
        let query = {};

        if (!auth?.user?.is_admin) {
          query = {
            filters: {
              uid: auth?.user?.uid,
            },
          };
        } else {
          query = {
            filters: {
              is_deleted: false,
            },
          };
        }

        return query;
      })(),
      transformer: (item) => ({
        value: item?.id,
        label: `${item?.first_name} ${item?.last_name}`,
      }),
      onSuccess: (data) =>
        setSelectorValues((prev) => ({
          ...prev,
          employee: data,
        })),
    },
  ];

  const handleValuesChange = (_, inputValues) => {
    setAllValues((prev) => ({
      ...prev,
      ...inputValues,
    }));
  };

  const handleFinish = async (values) => {
    setSubmitting(true);

    validateTasks();
    validateIssues();

    if (errors?.tasks?.length > 0 || errors?.issues?.length > 0) {
      setSubmitting(false);

      notification["error"]({
        message: config?.title,
        description: `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`,
      });
    } else {
      try {
        const entryResp = await axios.get(
          `/${config?.slugs?.plural}?${qs.stringify({
            filters: {
              employee: {
                id: values?.employee,
              },
              createdAt: {
                $gte: moment()
                  ?.startOf("day")
                  ?.format("YYYY-MM-DDTHH:mm:ss[Z]"),
                $lte: moment()?.endOf("day")?.format("YYYY-MM-DDTHH:mm:ss[Z]"),
              },
            },
          })}`
        );

        if (entryResp?.data?.data?.length <= 0) {
          const response = await axios.post(`/${config?.slugs?.plural}`, {
            data: {
              ...values,
              uid: v4(),
              tasks: actualTasks,
              issues,
              project: selectedProject,
              attached_photo:
                values?.attached_photo && values?.attached_photo?.data
                  ? values?.attached_photo
                  : null,
              // creator: auth?.user?.id,
            },
          });
          if (response?.data) {
            notification["success"]({
              message: config?.title,
              description: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
            });
            config?.actions?.onBack();
          } else {
            throw new Error();
          }
        } else {
          notification["error"]({
            message: config?.title,
            description: `This employee already created a ${config?.entityNames?.singular?.toLowerCase()}!`,
          });
        }
      } catch (error) {
        notification["error"]({
          message: config?.title,
          description: `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`,
        });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleCancel = () => { };

  const isInToday = (startDate, endDate) => {
    let todayStartValue = moment()?.startOf("day")?.valueOf();
    let todayEndValue = moment()?.endOf("day")?.valueOf();
    let startDateValue = moment(startDate)?.startOf("day")?.valueOf();
    let endDateValue = moment(endDate)?.endOf("day")?.valueOf();

    return todayStartValue >= startDateValue && todayEndValue <= endDateValue;
  };

  const fetchTasksByEmployeeId = async (id) => {
  try {
    const queryObject = {
      populate: '*',
      filters: {
        assignees: {
          id: {
            $eq: id,
          },
        },
        status: {
          $ne: "Completed",
        },
      },
    };

    const resp = await axios.get(`/tasks?${qs.stringify(queryObject)}`);

    let projectSet = new Set();
    let newTasks = [];
    let newActualTasks = [];

    resp?.data?.data?.forEach((item) => {
      // ✅ collect projects for dropdown (always)
      if (item?.attributes?.project?.data) {
        projectSet.add(item?.attributes?.project?.data?.id);
      }

      // ✅ only add tasks if active today
      if (isInToday(item?.attributes?.start_date, item?.attributes?.end_date)) {
        newTasks.push({
          ...item?.attributes,
          id: item?.id,
        });

        newActualTasks.push({
          id: item?.id,
          finished_date: moment(item?.attributes?.end_date),
          completion_percentage: 0,
          completed: "No",
          notes: "",
          value: item?.id,
          label: item?.attributes?.name,
          description: item?.attributes?.description ?? "-",
          attached_photo: null,
          project: item?.attributes?.project?.data?.attributes,
          projectId: item?.attributes?.project?.data?.id,
        });
      }
    });

    // ✅ build projects array for dropdown
    const projectArray = Array.from(projectSet).map((projectId) => {
      const taskWithProject = resp?.data?.data?.find(
        (task) => task?.attributes?.project?.data?.id === projectId
      );
      return {
        value: projectId,
        label: taskWithProject?.attributes?.project?.data?.attributes?.name,
      };
    });

    // ✅ set state
    setProjects(projectArray);     // all projects
    setTasks(newTasks);           // only today's tasks
    setActualTasks(newActualTasks);

    console.log("Projects:", projectArray);
    console.log("Tasks today:", newTasks);

  } catch (error) {
    console.error("Error fetching tasks", error);
  }
};


  const handleProjectChange = (projectId) => {
    setSelectedProject(projectId);

    // Filter tasks based on selected project
    const filteredTasks = actualTasks.filter(
      (task) => task?.projectId === projectId
    );

    setTasks(filteredTasks);
  };


  // Function to handle image upload
  const uploadImage = (imageFile, taskId) => {
    const formData = new FormData();
    formData.append("files", imageFile); // Append the selected image file to FormData

    // Use axios to post the image to the API
    axios.post("/upload", formData, {
      headers: {
        'Content-Type': 'multipart/form-data', // Set the correct content type for file upload
      },
    })
      .then((response) => {
        const data = response.data; // Get the response data

        if (data?.length > 0) {
          // Store the response data (e.g., image URL) as 'attached_photo'
          setActualTasks((prev) =>
            prev?.map((item) => {
              if (item?.id === taskId) {
                item["attached_photo"] = data?.[0]; // Assuming the API returns the image URL
              }
              return item;
            })
          );
        } else {
          console.error("Failed to upload image:", data?.message);
        }
      })
      .catch((error) => {
        console.error("Error uploading image:", error);
      });
  };

  const onEditTask = (id, key, value) => {
    setActualTasks((prev) =>
      prev?.map((item) => {
        if (item?.id === id) {
          item[key] = value;

          // If the key is 'completion_percentage' and the value is 100, set 'completed' to 'Yes'
          if (key === "completion_percentage" && value === 100) {
            item["completed"] = "Yes";
          }

          // If the key is 'completion_percentage' and value is less than 100, ensure 'completed' is 'No'
          if (key === "completion_percentage" && value < 100) {
            item["completed"] = "No";
          }

          // If the key is 'image', store the selected image file
          if (key === "image") {
            uploadImage(value, id); // Call the upload function with the image file and task id
          }
        }
        return item;
      })
    );
  };


  const onAddIssue = () => {
    setIssues((prev) =>
      prev?.concat({
        id: v4(),
        issue: "",
        risk: "",
        mitigation: "",
        notes: "",
      })
    );
  };

  const onEditIssue = (id, key, value) => {
    setIssues((prev) =>
      prev?.map((item) => {
        if (item?.id === id) {
          item[key] = value;
        }

        return item;
      })
    );
  };

  const onRemoveIssue = (id) => {
    setIssues((prev) => prev?.filter((item) => item?.id !== id));

    notification["success"]({
      message: `Remove Issue`,
      description: `Remove issue successfully!`,
    });
  };

  const validateTasks = () => {
    if (actualTasks?.length > 0) {
      let results = [];

      for (let i = 0; i < actualTasks?.length; i++) {
        if (!actualTasks[i]?.finished_date) {
          results.push(`[TASK-${i + 1}] Finished date is required!`);
        }
      }

      setErrors((prev) => ({
        ...prev,
        tasks: results,
      }));
    }
  };

  const validateIssues = () => {
    if (issues?.length > 0) {
      let results = [];

      for (let i = 0; i < issues?.length; i++) {
        if (issues[i]?.issue === "") {
          results.push(`[Issue No. ${i + 1}] Project issue is required!`);
        }

        if (issues[i].risk === "") {
          results.push(`[Issue No. ${i + 1}] Risk is required!`);
        }

        if (issues[i].mitigation === "") {
          results.push(`[Issue No. ${i + 1}] Mitigation is required!`);
        }
      }

      setErrors((prev) => ({
        ...prev,
        issues: results,
      }));
    }
  };

  useEffect(() => {
    contentTypes?.forEach((contentType) => {
      fetchData(contentType);
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (allValues?.employee) {
      fetchTasksByEmployeeId(allValues?.employee);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allValues?.employee]);

  useEffect(() => {
    const employeeId = selectorValues?.employee?.[0]?.value;

    fetchTasksByEmployeeId(employeeId);

    form.setFieldsValue({
      date: moment(),
      employee: employeeId,
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectorValues?.employee]);

  console.log("daily report", tasks, actualTasks, projects, selectedProject);

  return (
    <>
      <Helmet>
        <title>{config?.pageTitle}</title>
      </Helmet>

      <Breadcrumb style={styles.breadcrumbs}>
        {config?.breadcrumbs?.map((breadcrumb, index) => (
          <Breadcrumb.Item key={index}>
            <Link to={breadcrumb?.path}>{breadcrumb?.title}</Link>
          </Breadcrumb.Item>
        ))}
      </Breadcrumb>

      <PageHeader
        title={config?.title}
        style={styles.pageHeader}
        onBack={config?.actions?.onBack}
      ></PageHeader>

      <Form
        form={form}
        name={config?.id}
        layout="vertical"
        onFinish={handleFinish}
        style={styles.form}
        scrollToFirstError
        onValuesChange={handleValuesChange}
      >
        <Row gutter={24}>
          <Col span={12}>
            <FormElement
              {...config?.components?.find((item) => item?.name === "employee")}
              values={selectorValues}
              form={form}
              disabled={!auth?.user?.is_admin}
            />
          </Col>

          <Col span={12}>
            <FormElement
              {...config?.components?.find((item) => item?.name === "date")}
              values={selectorValues}
              form={form}
            />
          </Col>

          {/* <Col span={12}>
            <FormElement
              {...config?.components?.find(
                (item) => item?.name === "attached_photo"
              )}
              values={selectorValues}
              form={form}
            />
          </Col> */}

          <Col span={12}>
            <FormElement
              {...config?.components?.find((item) => item?.name === "timesheet")}
              values={selectorValues}
              form={form}
            />
          </Col>

          <Col span={12}>
            <Form.Item label="Select Project" name="project">
              <Select
                placeholder="Select a project"
                onChange={handleProjectChange} // Call the handler on project change
                options={projects} // Use the state to populate projects
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <FormElement
              {...config?.components?.find((item) => item?.name === "details")}
              values={selectorValues}
              form={form}
            />
          </Col>

          <Col span={24}>
            <h3 style={styles.title}>Tasks</h3>
            <div style={{ overflow: "auto" }}>
              <table className="public-form-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th style={{ textAlign: "center" }}>Task</th>
                    <th >Details</th>
                    <th style={{ textAlign: "center" }}>Start Date</th>
                    <th style={{ textAlign: "center" }}>Estimated Date</th>
                    <th style={{ textAlign: "center" }}>Finished Date</th>
                    <th style={{ textAlign: "center" }}>
                      Percentage of Completion
                    </th>
                    <th style={{ textAlign: "center" }}>Completed?</th>
                    <th style={{ textAlign: "center" }}>Notes</th>
                    <th style={{ width: '15%', textAlign: "center" }}>Attached Photo</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks?.length === 0 && (
                    <tr>
                      <td colSpan={8}>
                        <div style={styles.loaderContainer}>
                          <Empty />
                        </div>
                      </td>
                    </tr>
                  )}

                  {tasks?.length > 0 &&
                    tasks?.map((task, index) => (
                      <tr key={task?.id}>
                        <td style={{ fontWeight: "bold" }}>TASK-{task?.id}</td>
                        <td>{task?.label}</td>
                        <td>{task?.details}</td>
                        <td style={{ textAlign: "center" }}>
                          {moment(task?.start_date).format("DD-MM-YYYY")}
                        </td>
                        <td style={{ textAlign: "center" }}>
                          {moment(task?.end_date).format("DD-MM-YYYY")}
                        </td>
                        <td>
                          <DatePicker
                            style={{ width: "100%" }}
                            defaultValue={moment(task?.end_date)}
                            value={actualTasks?.[index]?.finished_date}
                            onChange={(value) =>
                              onEditTask(task?.id, "finished_date", value)
                            }
                          />
                        </td>
                        <td>
                          <InputNumber
                            min={0}
                            defaultValue={0}
                            placeholder="Enter percentage"
                            value={actualTasks?.[index]?.completion_percentage}
                            onChange={(value) =>
                              onEditTask(
                                task?.id,
                                "completion_percentage",
                                value
                              )
                            }
                            style={{ width: "100%" }}
                          />
                        </td>
                        <td>
                          <Select
                            defaultValue="No"
                            style={{ width: "100%" }}
                            value={actualTasks?.[index]?.completed}
                            options={[
                              {
                                value: "No",
                                label: "No",
                              },
                              {
                                value: "Yes",
                                label: "Yes",
                              },
                            ]}
                          />
                        </td>
                        <td>
                          <Input
                            placeholder="Enter notes"
                            value={actualTasks?.[index]?.notes}
                            onChange={(e) =>
                              onEditTask(task?.id, "notes", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          {/* Image Picker Field */}
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              onEditTask(task?.id, "image", e.target.files[0])
                            }
                            style={{ width: "100%" }}
                          />
                        </td>
                      </tr>
                    ))}

                </tbody>
              </table>
            </div>
          </Col>

          <Errors errors={errors?.tasks} />

          <Col span={24}>
            <div style={styles.header}>
              <h3 style={styles.title}>
                Project Risks, Issues, and Mitigation Plans
              </h3>

              <Space>
                <Button type="primary" onClick={onAddIssue}>
                  New Item
                </Button>
              </Space>
            </div>
            <div style={{ overflow: "auto" }}>
              <table className="public-form-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Task</th>
                    <th>Project Issue</th>
                    <th style={{ width: "20%", textAlign: "left" }}>Risk</th>
                    <th style={{ width: "20%", textAlign: "left" }}>
                      Mitigation
                    </th>
                    <th style={{ width: "20%", textAlign: "left" }}>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {issues?.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        <div style={styles.loaderContainer}>
                          <Empty />
                        </div>
                      </td>
                    </tr>
                  )}

                  {issues?.length > 0 &&
                    issues?.map((issue, index) => (
                      <tr key={issue?.id}>
                        <td style={{ fontWeight: "bold" }}>{index + 1}</td>
                        <td>
                          <Select
                            placeholder="Select task"
                            value={issue?.task}
                            onChange={(value) =>
                              onEditIssue(issue?.id, "task", value)
                            }
                            options={actualTasks}
                          />
                        </td>
                        <td>
                          <Input
                            placeholder="Enter project issue"
                            value={issue?.issue}
                            onChange={(e) =>
                              onEditIssue(issue?.id, "issue", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <Input
                            placeholder="Enter risk"
                            value={issue?.risk}
                            onChange={(e) =>
                              onEditIssue(issue?.id, "risk", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <Input
                            placeholder="Enter mitigation"
                            value={issue?.mitigation}
                            onChange={(e) =>
                              onEditIssue(
                                issue?.id,
                                "mitigation",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Input
                            placeholder="Enter notes"
                            value={issue?.notes}
                            onChange={(e) =>
                              onEditIssue(issue?.id, "notes", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <Popconfirm
                            title={`Are you sure to remove this item?`}
                            okText="Yes"
                            cancelText="No"
                            onConfirm={() => onRemoveIssue(issue?.id)}
                          >
                            <Tooltip placement="bottom" title={`Remove Item`}>
                              <Button type="danger" icon={<DeleteOutlined />} />
                            </Tooltip>
                          </Popconfirm>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Col>

          <Errors errors={errors?.issues} />
        </Row>

        <Space style={styles.buttons}>
          <Space>
            <Button onClick={config?.actions?.onBack}>Cancel</Button>

            <Button type="primary" htmlType="submit" loading={submitting}>
              Save
            </Button>
          </Space>
        </Space>
      </Form>
    </>
  );
};

const styles = {
  pageHeader: {
    padding: 0,
    paddingBottom: 24,
  },
  form: {
    width: "100%",
  },
  buttons: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  loaderContainer: {
    textAlign: "center",
    padding: 12,
  },
  header: {
    marginBottom: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errors: {
    marginBottom: 24,
  },
  errorsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  alert: {
    marginBottom: 6,
  },
};

export default Page;
