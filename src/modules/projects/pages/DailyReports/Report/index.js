import React, { useRef, useEffect, useState } from "react";
import { PageHeader, Breadcrumb, Button, Tooltip, Space, DatePicker, Col, Input, Row, Table, Select } from "antd";
import config from "./config";
import { useNavigate, Link } from "react-router-dom";
import { Box } from "@chakra-ui/react";
import pluralize from "pluralize";
import { ReloadOutlined, DownloadOutlined } from "@ant-design/icons";
import _ from "lodash";
import qs from "qs";
import moment from "moment";
import { useSelector } from "react-redux";
import { MAX_PAGINATION_LIMIT, STRAPI_URL } from "../../../../../constants";
import { axios } from "../../../../../App";
import { ReportDataTable } from "../../../components";
import { Bar, Column, Pie } from "@ant-design/plots";

const DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss[Z]";

const Page = (props) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
  });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({});
  const [searched, setSearched] = useState(false);
  const { user } = useSelector((state) => state?.auth);
  const [chartData, setchartData] = useState([]);
  const [secondChartData, setSecondChartData] = useState([])
  const [allTasks, setallTasks] = useState([])
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`projects`);

      if (response?.data) {
        let options = [
          {
            value: "",
            label: "All Projects",
          },
        ];

        response?.data?.data?.forEach((record) => {
          options?.push({
            value: record?.id,
            label: record?.attributes?.name,
          });
        });

        setProjects(options);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const secondChart = (response) => {
    let completedTasks = 0;
    let incompleteTasks = 0;
    let totalTasks = 0;

    response?.data?.data?.forEach(item => {
      const tasks = item?.attributes?.tasks || [];
      totalTasks += tasks.length
      tasks.forEach(task => {
        if (task.completed === "Yes") {
          completedTasks++;
        } else {
          incompleteTasks++;
        }
      });
    });

    const chartData = [
      { type: 'Total Tasks', value: totalTasks },
      { type: 'Completed', value: completedTasks },
      { type: 'Pending', value: incompleteTasks },
    ];

    return chartData;
  };


  const fetchData = async (params = null) => {
    try {
      setLoading(true);

      const queryObject = {
        populate: "*",
        sort: ["date:desc"],
        pagination: {
          limit: MAX_PAGINATION_LIMIT,
        },
      };

      if (!_.isEmpty(params)) {
        queryObject["filters"] = params;
      }

      const response = await axios.get(
        `${config?.slugs?.plural}?${qs.stringify(queryObject)}`
      );

      if (response?.data) {
        setData(
          response?.data?.data?.map((item) => ({
            id: item?.id,
            first_tasks: {
              data: {
                attributes: item?.attributes?.tasks?.[0],
              },
            },
            task_names: item?.attributes?.tasks?.map(
              (item) => `${item?.label}`
            )?.join(', '),
            finished_date: moment(item?.attributes?.tasks?.[0]?.finished_date).format("DD-MM-YYYY"),
            ...item?.attributes,
          }))
        );

        // set all tasks to alltasks

        setallTasks(
          response?.data?.data?.flatMap((item) => item?.attributes?.tasks ?? [])
        );

        const data = secondChart(response);

        setchartData(data);

        const groupedData = response?.data?.data?.reduce((acc, item) => {
          const employee = `${item?.attributes?.employee?.data?.attributes?.first_name} ${item?.attributes?.employee?.data?.attributes?.last_name}`;
          const tasks = item?.attributes?.tasks || [];

          if (!acc[employee]) {
            acc[employee] = { completed: 0, incomplete: 0 };
          }

          // Counting completed and incomplete tasks for each employee
          tasks.forEach(task => {
            if (task.completed === "Yes") {
              acc[employee].completed += 1;
            } else {
              acc[employee].incomplete += 1;
            }
          });

          return acc;
        }, {});

        // Formatting the data for the Bar chart
        const formattedChartData = Object.entries(groupedData || {}).map(([employee, counts]) => [
          { name: `${employee}`, type: `Completed`, value: counts.completed },
          { name: `${employee}`, type: `Pending`, value: counts.incomplete }
        ]).flat();

        // Setting the formatted data into state
        setSecondChartData(formattedChartData);

        setTotal(response?.data?.meta?.pagination?.total);

        setPagination({
          ...response?.data?.meta?.pagination,
          pageSize: 10,
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    onSearch();
  };

  const getColumnFilterProps = ({ dataIndex, references = {} }) => {
    if (typeof references?.fieldName === "function") {
      const transformer = references?.fieldName;

      return {
        render: (data) => transformer(data?.data?.attributes) || "N/A",
      };
    } else {
      return {
        render: (data) =>
          data?.data?.attributes?.[references?.fieldName] || "N/A",
      };
    }
  };

  const getColumnProps = (column) => {
    if (column?.references) {
      return getColumnFilterProps(column);
    }

    return column;
  };

  const onSearch = () => {
    setSearched(true);
    let filters = [
      {
        $or: [
          {
            employee: {

              first_name: {
                $containsi: searchValues?.keyword?.toLowerCase(),
              },

            }
          }
        ],
      },

      getFiltersForRoles(),
    ];

    if (selectedProject !== "") {
      filters.push({
        project: selectedProject,
      });
    }

    if (searchValues?.start_date) {
      filters.push({
        start_date: {
          $gte: searchValues.start_date.format("YYYY-MM-DD"),
        },
      });
    }

    if (searchValues?.end_date) {
      filters.push({
        end_date: {
          $lte: searchValues.end_date.format("YYYY-MM-DD"),
        },
      });
    }

    fetchData({
      $and: filters,
    });
  };

  const onReset = () => {
    setSearchValues({});
    fetchData(getFiltersForRoles());
    setSearched(false);
  };

  const getResultsMessage = () => {
    if (!_.isEmpty(searchValues) && !loading && searched) {
      return total > 0 ? (
        <span>
          <strong>{total}</strong> matched results
        </span>
      ) : (
        <span>No matched results</span>
      );
    }

    return (
      <span>
        <strong>{total}</strong> total records
      </span>
    );
  };

  const renderHeaderButtons = () => {
    let buttons = [
      <Tooltip placement="top" title="Refresh">
        <Button
          icon={<ReloadOutlined />}
          onClick={refreshData}
          loading={loading}
        />
      </Tooltip>,
    ];

    return buttons;
  };

  const getFiltersForRoles = () => {
    const userType = user?.user_type?.toLowerCase()?.replace(/\s/i, "_");

    if (user?.is_admin) {
      return {};
    }

    if (userType === "employee") {
      return {
        $or: [
          {
            project_managers: {
              uid: user?.uid,
            },
          },
          {
            members: {
              uid: user?.uid,
            },
          },
        ],
      };
    }

    return {
      [pluralize(userType)]: {
        uid: user?.uid,
      },
    };
  };

  useEffect(() => {
    fetchProjects()
    fetchData(getFiltersForRoles());

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const barConfig = {
  //   data: secondChartData,
  //   xField: 'value',
  //   yField: 'type',
  //   seriesField: 'type',
  //   colorField: 'type',
  //   tooltip: {
  //     fields: ['type', 'value'],
  //     showTitle: false,
  //   },
  //   barWidthRatio: 0.4,
  //   height: 400,
  //   xAxis: {
  //     label: {
  //       formatter: (v) => `${v}%`,
  //     },
  //   },
  //   label: {
  //     position: 'middle',
  //     layout: [
  //       {
  //         type: 'interval-adjust-position',
  //       },
  //       {
  //         type: 'interval-hide-overlap',
  //       },
  //       {
  //         type: 'adjust-color',
  //       },
  //     ],
  //   },
  //   interactions: [{ type: 'active-region' }],
  // };

  const barConfig = {
    data: secondChartData,
    isStack: true,  // Stack the bars for comparison
    xField: 'value',  // x-axis will be the number of tasks
    yField: 'name',   // y-axis will be the employee names
    seriesField: 'type',  // 'Completed' and 'Incomplete' tasks as series
    color: ['#CF6C58', '#2E943E', '#2E4494', '#000000', '#4BC0C0'], // Custom colors
    legend: {
      position: 'top-left',
    },
    label: {
      position: 'middle', // Labels inside the bars
      layout: [
        { type: 'interval-adjust-position' },
        { type: 'interval-hide-overlap' },
        { type: 'adjust-color' }
      ],
    },
  };

  const secondChartConfig = {
    appendPadding: 10,
    data: chartData,
    angleField: 'value',
    colorField: 'type',
    radius: 1,
    label: {
      type: 'inner',
      offset: '-30%',
      content: '{value}',
      style: {
        fontSize: 14,
        textAlign: 'center',
      },
    },
    interactions: [{ type: 'element-active' }],
    color: ['#CF6C58', '#2E943E', '#2E4494', '#000000', '#4BC0C0'], // Custom colors
  };

  const task_columns = [
    {
      title: "Attached Images",
      dataIndex: "attached_photo",
      selectable: true,
      render: (record) => <img src={`${STRAPI_URL}${record?.url}`} alt="attachment" width={150} height={150} style={{ objectFit: 'cover' }} />,
    },
    {
      title: "Task",
      dataIndex: "label",
      selectable: true,
    },
    {
      title: "Finished Date",
      dataIndex: "finished_date",
      selectable: true,
      sorter: (a, b) => moment(a.finished_date).unix() - moment(b.finished_date).unix(),
      render: (text) => <span>{moment(text).format("DD-MM-YYYY")}</span>,
    },
    {
      title: "Details",
      dataIndex: "notes",
      selectable: true,
    },
  ]

  console.log('dfnabsfasdk', data, allTasks)

  return (
    <Box>
      <ReportDataTable
        data={data}
        config={{
          ...config,
          columns: config?.columns?.map((column) => ({
            ...column,
            ...getColumnProps(column),
          })),
        }}
        loading={loading}
        pagination={pagination}
        use_handlePrint={true}
        projects_data={allTasks}
        projects_column={task_columns}
        searchValues={searchValues}
        actions={{
          onAdd: () => navigate(`/quick-projects/${config?.slugs?.plural}/add`),
          onRefresh: refreshData,
        }}
        Toolbar={
          <div className="toolbar">
            <Row gutter={16}>
              <Col span={10}>
                <Input
                  value={searchValues?.keyword}
                  placeholder="Search for keyword..."
                  onChange={(e) =>
                    setSearchValues((prev) => ({
                      ...prev,
                      keyword: e.target.value,
                    }))
                  }
                />
              </Col>
              <Col span={7}>
                <DatePicker
                  onChange={(value) =>
                    setSearchValues((prev) => ({
                      ...prev,
                      start_date: value,
                    }))
                  }
                  value={searchValues?.start_date}
                  placeholder="Select start date"
                  style={styles.datePicker}
                />
              </Col>
              <Col span={7}>
                <DatePicker
                  onChange={(value) =>
                    setSearchValues((prev) => ({
                      ...prev,
                      end_date: value,
                    }))
                  }
                  value={searchValues?.endDate}
                  placeholder="Select end date"
                  style={styles.datePicker}
                />
              </Col>
              <Col span={7}>
                <Select
                  value={selectedProject}
                  onChange={setSelectedProject}
                  options={projects}
                  style={{ width: "100%", marginTop: '20px' }}
                  placeholder="Select Project"
                />
              </Col>
            </Row>
            <div className="toolbar-buttons">
              <p className="toolbar-results">{getResultsMessage()}</p>
              <Space>
                <Button onClick={onReset}>Reset</Button>
                <Button type="primary" onClick={onSearch}>
                  Search
                </Button>
              </Space>
            </div>
          </div>
        }
        buttons={renderHeaderButtons()}
        onBack={() => navigate(`/quick-projects/reports`)}
      />
      <div style={{ fontSize: '20px' }}>
        <Table
          dataSource={allTasks}
          columns={task_columns}
          pagination={10}
        />
      </div>
      <div style={{ marginBottom: '100px', fontSize: '20px' }} id="barGraph">
        <span >Employee Tasks assigned and completed</span>
        <Bar {...barConfig} />
      </div>
      <div style={{ marginBottom: '30px', fontSize: '20px', maxWidth: '600px' }} id="pieChart">
        <span>Total Tasks for the Period</span>
        <Pie {...secondChartConfig} />
      </div>

    </Box>
  );
};

const styles = {
  breadcrumbs: {},
  pageHeader: {
    padding: 0,
    paddingBottom: 12,
  },
  datePicker: {
    width: "100%",
  },
};

export default Page;