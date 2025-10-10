import React, { useState, useEffect, useMemo, useRef } from "react";
import { ReportDataTable } from "../../../components";
import { useNavigate } from "react-router-dom";
import { Space, Button, Row, Col, Input, Tooltip, DatePicker, Select } from "antd";
import qs from "qs";
import config from "./config";
import { axios } from "../../../../../App";
import _ from "lodash";
import { ReloadOutlined } from "@ant-design/icons";
import moment from "moment";
import { MAX_PAGINATION_LIMIT } from "../../../../../constants";
import { Column, Pie } from "@ant-design/plots";

const DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss[Z]";

const Page = () => {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageSize: 10 });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({});

  // I keep a wrapper for charts if you later hook up PDF export
  const exportRef = useRef(null);

  const fetchProjects = async () => {
    try {
      const query = {
        fields: ["name"],
        sort: ["name:asc"],
        pagination: { limit: MAX_PAGINATION_LIMIT },
      };
      const res = await axios.get(`projects?${qs.stringify(query, { encodeValuesOnly: true })}`);
      const options = [{ value: "", label: "All Projects" }];
      res?.data?.data?.forEach((p) => {
        options.push({ value: p?.id, label: p?.attributes?.name });
      });
      setProjects(options);
    } catch (err) {
      console.error("fetchProjects error:", err);
    }
  };

  const normalizeItem = (item) => {
    const a = item?.attributes || {};
    const projectName = a?.project?.data?.attributes?.name || "";
    const taskName = a?.task?.data?.attributes?.name || "";

    return {
      id: item?.id,
      ...a,
      projectName,
      taskName,
      task_code: a?.task_code ?? a?.task?.data?.id ?? "",
      activity_name: a?.activity_name ?? taskName ?? "",
      bl_project_start: a?.bl_project_start || null,
      bl_project_finish: a?.bl_project_finish || null,
      completed: _.isNumber(a?.completed) ? a?.completed : null,
    };
  };

  const fetchData = async (filters = null) => {
    try {
      setLoading(true);

      const queryObject = {
        populate: {
          project: { fields: ["name"] },
          task: { fields: ["name"] },
        },
        sort: ["bl_project_start:asc", "createdAt:desc"],
        pagination: { limit: MAX_PAGINATION_LIMIT },
      };

      if (!_.isEmpty(filters)) queryObject.filters = filters;

      const res = await axios.get(`${config?.slugs?.plural}?${qs.stringify(queryObject, { encodeValuesOnly: true })}`);

      const rows = res?.data?.data?.map(normalizeItem) || [];
      setData(rows);
      setTotal(res?.data?.meta?.pagination?.total || 0);
      setPagination({ ...res?.data?.meta?.pagination, pageSize: 10 });
    } catch (err) {
      console.error("fetchData error:", err);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => onSearch();

  const getColumnFilterProps = ({ references = {} }) => {
    if (typeof references?.fieldName === "function") {
      const transformer = references.fieldName;
      return { render: (rel) => transformer(rel?.data?.attributes) || "N/A" };
    }
    return { render: (rel) => rel?.data?.attributes?.[references?.fieldName] || "N/A" };
  };

  const getColumnProps = (column) => {
    if (column?.references) return { ...column, ...getColumnFilterProps(column) };
    return column;
  };

  const onSearch = () => {
    const keyword = (searchValues?.keyword || "").trim();
    const orFilters = [];

    if (keyword) {
      orFilters.push(
        { task_code: { $containsi: keyword } },
        { contract_short_name: { $containsi: keyword } },
        { structure_type_fk: { $containsi: keyword } },
        { structure: { $containsi: keyword } },
        { component: { $containsi: keyword } },
        { component_id: { $containsi: keyword } },
        { unit: { $containsi: keyword } },
        { task: { name: { $containsi: keyword } } }
      );

      const n = Number(keyword);
      if (Number.isFinite(n)) {
        orFilters.push(
          { weightages: { $eq: n } },
          { scope: { $eq: n } },
          { completed: { $eq: n } },
          { task: { id: { $eq: n } } }
        );
      }
    }

    const andFilters = [];

    if (searchValues?.start_date && searchValues?.end_date) {
      andFilters.push({
        bl_project_start: {
          $gte: moment(searchValues?.start_date).format(DATE_TIME_FORMAT),
        },
      });
      andFilters.push({
        bl_project_finish: {
          $lte: moment(searchValues?.end_date).format(DATE_TIME_FORMAT),
        },
      });
    } else {
      if (searchValues?.start_date) {
        andFilters.push({
          bl_project_start: { $gte: moment(searchValues?.start_date).format(DATE_TIME_FORMAT) },
        });
      }
      if (searchValues?.end_date) {
        andFilters.push({
          bl_project_finish: { $lte: moment(searchValues?.end_date).format(DATE_TIME_FORMAT) },
        });
      }
    }

    if (selectedProject !== "" && selectedProject !== null) {
      andFilters.push({ project: { id: { $eq: selectedProject } } });
    }

    const finalFilters = {};
    if (orFilters.length) finalFilters["$or"] = orFilters;
    if (andFilters.length) finalFilters["$and"] = andFilters;

    if (_.isEmpty(finalFilters)) fetchData();
    else fetchData(finalFilters);
  };

  const onReset = () => {
    setSearchValues({});
    setSelectedProject("");
    fetchData();
  };

  // I build the Newforms Excel URL and trigger download via a hidden anchor
  // const downloadExcel = () => {
  //   try {
  //     const dataForReport = {
  //       code: "NEWFORMS", // this tells the backend controller to use the Excel branch
  //       params: {
  //         start_date: searchValues?.start_date ? searchValues.start_date.format("YYYY-MM-DD") : undefined,
  //         end_date: searchValues?.end_date ? searchValues.end_date.format("YYYY-MM-DD") : undefined,
  //         projectId: selectedProject || undefined,
  //       },
  //     };

  //     const url = `${process.env.REACT_APP_BASE_API_URL}/reporter?${qs.stringify(dataForReport)}`;
  //     const link = document.createElement("a");
  //     link.href = url;
  //     document.body.appendChild(link);
  //     link.click();
  //     link.remove();
  //   } catch (err) {
  //     console.error("downloadExcel error:", err);
  //   }
  // };

  const renderHeaderButtons = () => [
    <Tooltip placement="top" title="Refresh" key="refresh">
      <Button icon={<ReloadOutlined />} onClick={refreshData} loading={loading} />
    </Tooltip>
  ];

  // charts
  const completionPieData = useMemo(() => {
    let complete = 0;
    let inProgress = 0;
    let unknown = 0;

    (data || []).forEach((r) => {
      if (_.isNumber(r?.completed)) {
        if (r.completed >= 100) complete += 1;
        else inProgress += 1;
      } else {
        unknown += 1;
      }
    });

    const totalCnt = complete + inProgress + unknown;
    if (!totalCnt) return [];

    const arr = [];
    if (complete) arr.push({ type: "Complete (100%)", value: complete });
    if (inProgress) arr.push({ type: "In-Progress (<100%)", value: inProgress });
    if (unknown) arr.push({ type: "Unknown", value: unknown });
    return arr;
  }, [data]);

  const CompletionPie = () => {
    if (!completionPieData.length) return <div>No data for completion chart</div>;
    const pieConfig = {
      appendPadding: 10,
      data: completionPieData,
      angleField: "value",
      colorField: "type",
      radius: 0.9,
      label: {
        type: "spider",
        labelHeight: 28,
        formatter: (d) => `${d.type}\n${(d.percent * 100).toFixed(1)}%`,
      },
      interactions: [{ type: "element-active" }],
    };
    return <Pie {...pieConfig} />;
  };

  const durationBarData = useMemo(() => {
    return (data || [])
      .map((r, i) => {
        const s = r?.bl_project_start ? new Date(r.bl_project_start) : null;
        const e = r?.bl_project_finish ? new Date(r.bl_project_finish) : null;
        let days = null;
        if (s && e && !isNaN(s) && !isNaN(e) && e >= s) {
          days = Math.round((e - s) / (1000 * 60 * 60 * 24));
        }
        return {
          name: r?.activity_name || r?.taskName || `Item ${i + 1}`,
          days: days ?? 0,
        };
      })
      .filter((x) => x.days >= 0);
  }, [data]);

  const DurationBar = () => {
    if (!durationBarData.length) return <div>No data for duration chart</div>;
    const barConfig = {
      data: durationBarData,
      xField: "name",
      yField: "days",
      legend: false,
      meta: { days: { alias: "Planned Days" } },
      columnWidthRatio: 0.8,
      label: { position: "middle", style: { fill: "#FFFFFF", opacity: 0.9 } },
    };
    return <Column {...barConfig} />;
  };

  useEffect(() => {
    fetchData();
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ReportDataTable
        data={data}
        config={{
          ...config,
          project_title: "",
          pie_title: "",
          columns: config?.columns?.map((c) => ({ ...c, ...getColumnProps(c) })),
        }}
        report_name={"Newform-report"}
        loading={loading}
        pagination={pagination}
        actions={{
          onAdd: () => navigate(`/quick-projects/${config?.slugs?.plural}/add`),
          onRefresh: refreshData,
        }}
        projects_data={[]}
        projects_column={[]}
        use_handlePrint={true}
        Toolbar={
          <div className="toolbar">
            <Row gutter={16}>
              <Col span={10}>
                <Input
                  value={searchValues?.keyword || ""}
                  placeholder="Search by task, code, component, unit…"
                  onChange={(e) => setSearchValues((p) => ({ ...p, keyword: e.target.value }))}
                />
              </Col>

              <Col span={7}>
                <DatePicker
                  onChange={(v) => setSearchValues((p) => ({ ...p, start_date: v }))}
                  value={searchValues?.start_date}
                  placeholder="BL start on/after"
                  style={{ width: "100%" }}
                />
              </Col>

              <Col span={7}>
                <DatePicker
                  onChange={(v) => setSearchValues((p) => ({ ...p, end_date: v }))}
                  value={searchValues?.end_date}
                  placeholder="BL finish on/before"
                  style={{ width: "100%" }}
                />
              </Col>

              <Col span={7}>
                <Select
                  value={selectedProject}
                  onChange={setSelectedProject}
                  options={projects}
                  style={{ width: "100%", marginTop: 20 }}
                  placeholder="Select Project"
                />
              </Col>
            </Row>

            <div className="toolbar-buttons">
              <p className="toolbar-results">
                {!_.isEmpty(searchValues) || selectedProject ? (
                  total > 0 ? (
                    <span>
                      <strong>{total}</strong> matched results
                    </span>
                  ) : (
                    <span>No matched results</span>
                  )
                ) : (
                  <span>
                    <strong>{total}</strong> total records
                  </span>
                )}
              </p>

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

      <div ref={exportRef} id="exportArea" style={{ padding: 12 }}>
        <div id="completionPie">
          <div style={{ margin: "2rem 0", fontSize: "18px" }}>
            <p>Completion Status</p>
            <div style={{ border: "1px solid #E9E9E9", width: "100%", borderRadius: 8, margin: "12px 0", padding: 10 }}>
              <CompletionPie />
            </div>
          </div>
        </div>

        <div id="durationBar">
          <div style={{ margin: "2rem 0", fontSize: "18px" }}>
            <p>Planned Duration (Baseline)</p>
            <div style={{ border: "1px solid #E9E9E9", width: "100%", borderRadius: 8, margin: "12px 0", padding: 10 }}>
              <DurationBar />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
