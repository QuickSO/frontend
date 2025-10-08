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
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { makeConfig } from "./config";
import { fetchData } from "../../../../../utils/helpers/data.helper";
import { axios } from "../../../../../App";
import qs from "qs";
import moment from "moment";
import { DeleteOutlined } from "@ant-design/icons";
import { v4 } from "uuid";
import { isEmpty } from "lodash";
import { BASE_API_URL, STRAPI_URL } from "../../../../../constants";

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
  const { id } = useParams();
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
  const [data, setData] = useState({});
  const contentTypes = [
    {
      slug: "employees",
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
        let dataToSend = {
          ...values,
          uid: v4(),
          tasks: actualTasks,
          issues,
          // attached_photo:
          //   values?.attached_photo !== "" && values?.attached_photo?.data
          //     ? values?.attached_photo
          //     : null,
          date: values?.date ? values?.date?.add(1, "days") : null,
          // creator: auth?.user?.id,
        };

        Object.keys(dataToSend).forEach((key) => {
          if (dataToSend?.[key] === "") {
            delete dataToSend[key];
          }

          if (dataToSend?.[key]?.data?.id) {
            dataToSend[key] = dataToSend?.[key]?.data?.id;
          }
        });

        const response = await axios.put(`/${config?.slugs?.plural}/${id}`, {
          data: dataToSend,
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
        populate: "*",
        filters: {
          assignees: [id],
          status: {
            $ne: "Completed",
          },
        },
      };
      const resp = await axios.get(`/tasks?${qs.stringify(queryObject)}`);

      if (resp?.data) {
        let newTasks = [];
        let newActualTasks = [];
        let entry = data?.tasks?.find((item) => item?.id === item?.id);

        resp?.data?.data?.forEach((item) => {
          if (
            isInToday(item?.attributes?.start_date, item?.attributes?.end_date)
          ) {
            newTasks.push({
              ...item?.attributes,
              id: item?.id,
            });

            newActualTasks.push({
              ...entry,
              finished_date: moment(entry?.finished_date),
            });
          }
        });

        if (data?.project) {
          const filterNewTaskByProject = newTasks?.filter(task => task?.project?.data?.id == data?.project)
          setTasks(filterNewTaskByProject);

        } else {

          setTasks(newTasks);
        }

        // setActualTasks(newActualTasks);
      }
    } catch (error) { }
  };

  const onEditTask = (id, key, value) => {
    setActualTasks((prev) =>
      prev?.map((item) => {
        if (item?.id === id) {
          item[key] = value;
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
    const fetchData = async () => {
      try {
        const queryObject = {
          populate: "*",
        };

        const response = await axios.get(
          `/${config?.slugs?.plural}/${id}?${qs.stringify(queryObject)}`
        );

        if (response?.data) {
          let newData = {
            ...response?.data?.data?.attributes,
            id: response?.data?.data?.id,
            employee: response?.data?.data?.attributes?.employee?.data?.id,
            project: response?.data?.data?.attributes?.project?.data?.id,
            date: response?.data?.data?.attributes?.date
              ? moment(response?.data?.data?.attributes?.date)
              : null,
          };

          if (
            isEmpty(newData?.attached_photo) ||
            isEmpty(newData?.attached_photo?.data)
          ) {
            newData["attached_photo"] = null;
          }

          setData(newData);

          setActualTasks(response?.data?.data?.attributes?.tasks);
          setIssues(response?.data?.data?.attributes?.issues);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (allValues?.employee) {
      fetchTasksByEmployeeId(allValues?.employee);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allValues?.employee]);

  useEffect(() => {
    form.setFieldsValue(data);

    if (data?.employee) {
      fetchTasksByEmployeeId(data?.employee);
    }

    // if (data?.tasks) {
    //   setActualTasks((prev) => [
    //     ...prev,
    //     ...data?.tasks?.map((item) => ({
    //       ...item,
    //       finished_date: moment(item?.finished_date),
    //     })),
    //   ]);
    // }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  console.log('dataaaa', data)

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
            />
          </Col>

          <Col span={12}>
            <FormElement
              {...config?.components?.find((item) => item?.name === "date")}
              values={selectorValues}
              form={form}
            />
          </Col>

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
                disabled={true}
                placeholder="Select a project"
              // onChange={handleProjectChange} // Call the handler on project change
              // options={projects} // Use the state to populate projects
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

          {/* <Col span={12}>
            <FormElement
              {...config?.components?.find(
                (item) => item?.name === "attached_photo"
              )}
              values={selectorValues}
              form={form}
              data={data}
            />
          </Col> */}


          <Col span={24}>
            <h3 style={styles.title}>Tasks</h3>
            <div style={{ overflow: "auto" }}>
              <table className="public-form-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th style={{}}>Task</th>
                    <th style={{ textAlign: "center" }}>Start Date</th>
                    <th style={{ textAlign: "center" }}>Estimated Date</th>
                    <th style={{ textAlign: "center" }}>Finished Date</th>
                    <th style={{ textAlign: "center" }}>
                      Percentage of Completion
                    </th>
                    <th style={{ textAlign: "center" }}>Completed?</th>
                    <th style={{ textAlign: "left" }}>Notes</th>
                    <th style={{ textAlign: "left" }}>Attached Photo</th>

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
                        <td>{task?.name}</td>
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
                            value={moment(actualTasks?.[index]?.finished_date)}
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
                            style={{ width: "100%", padding: 3 }}
                          />
                        </td>
                        <td>
                          <Select
                            defaultValue="No"
                            style={{ width: "100%" }}
                            value={actualTasks?.[index]?.completed}
                            onChange={(value) =>
                              onEditTask(task?.id, "completed", value)
                            }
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
                          <img src={`${STRAPI_URL}${actualTasks?.[index]?.attached_photo?.url}`} alt="" />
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
                            onChange={(value) => onEditIssue(issue?.id, "task", value)}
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
